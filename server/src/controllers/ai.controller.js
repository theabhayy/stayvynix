import OpenAI from 'openai';
import Property from '../models/Property.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── AI STAY MATCHMAKING ──────────────────────────────────────────────────────
export const aiMatchmaking = asyncHandler(async (req, res) => {
  const {
    mood,
    purpose,       // workation, vacation, romantic, adventure, family, solo
    budget,        // { min, max } per night
    location,
    duration,      // days
    groupSize,
    preferences,   // { nightlife, peaceful, nature, city, beach, mountain }
    travelStyle,   // luxury, mid-range, budget
    weather,       // warm, cold, mild
    mustHaveAmenities,
  } = req.body;

  // Build AI prompt
  const prompt = `You are Stayvynix's AI Travel Curator. Based on the traveler's profile, generate 3 specific, compelling property recommendations with match reasoning.

Traveler Profile:
- Mood: ${mood || 'adventurous'}
- Travel Purpose: ${purpose || 'vacation'}
- Budget: $${budget?.min || 50} - $${budget?.max || 300} per night
- Location Interest: ${location || 'anywhere'}
- Duration: ${duration || 7} days
- Group Size: ${groupSize || 2} people
- Vibe Preference: ${JSON.stringify(preferences || {})}
- Travel Style: ${travelStyle || 'mid-range'}
- Weather Preference: ${weather || 'warm'}
- Must-Have Amenities: ${mustHaveAmenities?.join(', ') || 'wifi'}

Return a JSON object with this exact structure:
{
  "recommendations": [
    {
      "searchQuery": { "city": "string", "category": "string", "amenities": ["string"], "maxPrice": number },
      "matchScore": number (85-99),
      "matchReason": "Engaging 2-sentence explanation of why this matches",
      "vibe": "2-3 word poetic description",
      "aiInsight": "One unique insider tip about this type of stay",
      "tags": ["string", "string", "string"]
    }
  ],
  "summary": "One paragraph personalized travel summary"
}`;

  let aiRecommendations;
  
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.8,
      max_tokens: 1500,
    });
    aiRecommendations = JSON.parse(completion.choices[0].message.content);
  } catch (err) {
    // Fallback mock when OpenAI key is not configured
    aiRecommendations = getMockRecommendations(req.body);
  }

  // Fetch actual properties from DB matching AI recommendations
  const results = await Promise.all(
    (aiRecommendations.recommendations || []).map(async (rec) => {
      const query = {
        isActive: true,
        status: 'published',
        ...(rec.searchQuery?.city && { 'location.city': new RegExp(rec.searchQuery.city, 'i') }),
        ...(rec.searchQuery?.category && { category: rec.searchQuery.category }),
        ...(rec.searchQuery?.maxPrice && { 'pricing.perNight': { $lte: rec.searchQuery.maxPrice } }),
        ...(budget?.min && { 'pricing.perNight': { $gte: budget.min } }),
      };

      const properties = await Property.find(query)
        .populate('host', 'name avatar')
        .select('title images location pricing ratings category capacity amenities')
        .limit(3)
        .sort('-ratings.average');

      return {
        ...rec,
        properties,
        searchQuery: rec.searchQuery,
      };
    })
  );

  res.json({
    success: true,
    data: {
      recommendations: results,
      summary: aiRecommendations.summary,
      profile: req.body,
    },
  });
});

// ─── AI TRAVEL ASSISTANT ──────────────────────────────────────────────────────
export const aiAssistant = asyncHandler(async (req, res) => {
  const { message, conversationHistory = [] } = req.body;

  if (!message) throw new AppError('Message is required.', 400);

  const systemPrompt = `You are Vynix, Stayvynix's friendly AI travel assistant. You help users with:
- Finding perfect stays based on their preferences
- Travel tips, packing advice, and destination guides  
- Understanding booking processes and policies
- Suggesting activities and restaurants at destinations
- Answering questions about properties they're considering

Keep responses concise, warm, and genuinely helpful. Use emojis occasionally for personality. 
If asked to book or search, guide users to Stayvynix's features.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...conversationHistory.slice(-10), // Keep last 10 messages for context
    { role: 'user', content: message },
  ];

  let reply;
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 500,
    });
    reply = completion.choices[0].message.content;
  } catch {
    reply = "I'm having a moment! 🌀 Please try again shortly. In the meantime, you can explore our properties or contact support.";
  }

  res.json({ success: true, data: { reply, role: 'assistant' } });
});

// ─── VOICE SEARCH ─────────────────────────────────────────────────────────────
export const voiceSearch = asyncHandler(async (req, res) => {
  const { transcript } = req.body;
  if (!transcript) throw new AppError('Transcript is required.', 400);

  let parsed;
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{
        role: 'user',
        content: `Extract search parameters from this voice query for a travel booking platform: "${transcript}"
        
Return JSON: { "city": string|null, "country": string|null, "checkIn": string|null, "checkOut": string|null, "guests": number|null, "category": string|null, "maxPrice": number|null }
Dates should be in ISO format if mentioned (relative to today: ${new Date().toISOString().split('T')[0]}). Only include fields that are clearly mentioned.`,
      }],
      response_format: { type: 'json_object' },
      max_tokens: 200,
    });
    parsed = JSON.parse(completion.choices[0].message.content);
  } catch {
    parsed = { city: transcript.split(' ').find((w) => w.length > 3) };
  }

  res.json({ success: true, data: { transcript, parsed } });
});

// ─── MOCK FALLBACK ────────────────────────────────────────────────────────────
function getMockRecommendations(params) {
  return {
    recommendations: [
      {
        searchQuery: { category: 'beachfront', maxPrice: params.budget?.max || 200 },
        matchScore: 94,
        matchReason: "Your relaxed vacation mood aligns perfectly with beachfront properties. The ocean view and gentle sounds will help you fully unwind.",
        vibe: "Sun-kissed serenity",
        aiInsight: "Early check-in at beachfront properties lets you catch the most magical morning light.",
        tags: ['oceanview', 'relaxing', 'sunsets'],
      },
      {
        searchQuery: { category: 'mountain', maxPrice: params.budget?.max || 200 },
        matchScore: 89,
        matchReason: "Mountain retreats match your preference for peaceful experiences away from crowds. Perfect for reconnecting with nature.",
        vibe: "Alpine tranquility",
        aiInsight: "Mountain properties often have the best stargazing — ask your host for the best spots.",
        tags: ['mountain', 'nature', 'peaceful'],
      },
      {
        searchQuery: { category: 'city', maxPrice: params.budget?.max || 200 },
        matchScore: 82,
        matchReason: "Urban stays give you the energy and convenience of city exploration with premium comfort.",
        vibe: "Metropolitan luxe",
        aiInsight: "City properties near public transit save hours — always check the walkability score.",
        tags: ['urban', 'walkable', 'vibrant'],
      },
    ],
    summary: `Based on your ${params.purpose || 'vacation'} plans, we've curated stays that perfectly balance your desire for ${params.mood || 'relaxation'} with practical needs. Each recommendation has been selected to maximize your experience within your $${params.budget?.max || 200}/night budget.`,
  };
}
