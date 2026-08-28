const Event = require('../models/Event');
const Notice = require('../models/Notice');
const Achievement = require('../models/Achievement');

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function fallbackAnswer(question, context) {
  const normalized = question.toLowerCase();
  if (/event|register|tournament|sport|match/.test(normalized)) {
    if (!context.events.length) return 'There are no published upcoming events yet. Please check back soon or contact the club committee.';
    return `Upcoming events: ${context.events.map((event) => `${event.name} on ${formatDate(event.date)}`).join('; ')}. Create an approved member account, then choose Enroll Now to register.`;
  }
  if (/notice|announcement|update/.test(normalized)) {
    return context.notices.length ? `Latest updates: ${context.notices.map((notice) => notice.title).join('; ')}.` : 'There are no published notices at the moment.';
  }
  if (/achievement|award|win/.test(normalized)) {
    return context.achievements.length ? `Recent achievements: ${context.achievements.map((achievement) => achievement.title).join('; ')}.` : 'Achievements will appear here as the club adds them.';
  }
  return 'I can help with upcoming events, registration, notices, and club achievements. Ask a short question such as “What events are open?”';
}

async function clubAssistant(request, response) {
  const question = String(request.body?.question || '').trim();
  if (!question) return response.status(400).json({ message: 'Please enter a question.' });
  if (question.length > 400) return response.status(400).json({ message: 'Keep your question within 400 characters.' });

  const now = new Date();
  const [events, notices, achievements] = await Promise.all([
    Event.find({ status: 'Open', date: { $gte: now } }).sort({ date: 1 }).limit(5).select('name date category location'),
    Notice.find().sort({ publishedDate: -1 }).limit(4).select('title text category publishedDate'),
    Achievement.find().sort({ achievedOn: -1 }).limit(4).select('title summary sport awardLevel achievedOn')
  ]);
  const context = { events, notices, achievements };

  if (!process.env.OPENAI_API_KEY) {
    return response.json({ answer: fallbackAnswer(question, context), mode: 'club-guide' });
  }

  const reference = [
    `Upcoming events: ${events.map((event) => `${event.name} (${formatDate(event.date)}, ${event.category}${event.location ? `, ${event.location}` : ''})`).join(' | ') || 'None'}`,
    `Latest notices: ${notices.map((notice) => `${notice.title}: ${notice.text}`).join(' | ') || 'None'}`,
    `Achievements: ${achievements.map((achievement) => `${achievement.title}: ${achievement.summary}`).join(' | ') || 'None'}`
  ].join('\n');

  try {
    const aiResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-5.6',
        store: false,
        max_output_tokens: 220,
        instructions: 'You are the concise SportsSync MU Club Guide. Answer only from the supplied club information. If the answer is unavailable, say so plainly. Never invent dates, contact details, results, or policies.',
        input: `Club information:\n${reference}\n\nStudent question: ${question}`
      })
    });
    const data = await aiResponse.json();
    if (!aiResponse.ok || !data.output_text) throw new Error(data?.error?.message || 'The AI service did not return an answer.');
    return response.json({ answer: data.output_text, mode: 'ai' });
  } catch (_error) {
    return response.json({ answer: fallbackAnswer(question, context), mode: 'club-guide' });
  }
}

module.exports = { clubAssistant };
