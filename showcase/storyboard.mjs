export const stages = ['Script validation','Voiceover synthesis','Footage selection','FFmpeg assembly + captions','Upload / publishing readiness'];
export function makeStoryboard({topic,audience,tone,duration}) {
  topic = String(topic).trim(); audience = String(audience).trim(); duration = Number(duration);
  if (!topic || topic.length > 120 || ![15,30,45,60].includes(duration) || !['educational','motivational','storytelling'].includes(tone) || !audience) throw new Error('Enter a topic and valid options.');
  const count = duration / 5;
  const lines = {educational:[`What should you know about ${topic}?`,`Start with one clear goal.`,`Break the idea into a simple example.`,`Check what works, then adjust.`],motivational:[`Ready to make progress on ${topic}?`,`Start small, even when it feels difficult.`,`Build a habit through steady action.`,`Keep going and review your progress.`],storytelling:[`Imagine a new approach to ${topic}.`,`At first, the challenge seems big.`,`A small change leads to a better routine.`,`What will you try next?`]}[tone];
  const scenes = Array.from({length:count},(_,i)=>({durationSec:5,narration:i===count-1?`Try one small step today. Share what you learn.`:lines[i%lines.length],onScreenText:i===0?topic:i===count-1?'Take the next step':`Step ${i}`,visualKeywords:i===0?['opening title','abstract background']:['illustration','motion graphics']}));
  return {mode:'template-demo',title:topic,audience,tone,targetSeconds:duration,scenes,caption:`A short introduction to ${topic}.`,hashtags:['#ShortVideo','#CreatorStudio']};
}
