export const DIALOGUE = {
  owl: {
    start: { speaker: 'PROFESSOR QUILL', line: 'Oh. An apprentice. I had hoped for a sunrise. Or at least a pair of spectacles.', choices: [
      ['What happened at midnight?', 'midnight'], ['Can you open the Orchid gate?', 'key'], ['I have something for your eye.', 'trade'], ['I’ll come back, Professor.', 'end']
    ] },
    midnight: { speaker: 'PROFESSOR QUILL', line: 'Alder scattered the three heart-gears: light, water, warmth. A test for the next keeper. He believed repair was another word for kindness.', choices: [['Where is Alder now?', 'alder'], ['How do I find the gears?', 'gears'], ['One more question…', 'start']] },
    alder: { speaker: 'PROFESSOR QUILL', line: 'On a train, chasing a rare spring blossom. But he left his best apprentice behind. Deliberately, I suspect.', choices: [['He trusts me?', 'trust'], ['Back to my questions.', 'start']] },
    trust: { speaker: 'PROFESSOR QUILL', line: 'Trust is a key, Wren. He gave you the whole garden. Now you must learn which way it turns.', choices: [['I’ll try.', 'start']] },
    gears: { speaker: 'PROFESSOR QUILL', line: 'Listen to the bird. Search the still water. Warm the roots. And when the gears are home, the bird’s melody will start the heart.', choices: [['What about that gate?', 'key'], ['Thank you.', 'end']] },
    key: { speaker: 'PROFESSOR QUILL', line: 'My Orchid key? Certainly. Once I can see who I’m giving it to. There is a spare lens in the grotto. Polish it first; I have standards.', choices: [['I’ll find it.', 'end'], ['I have a polished lens.', 'trade']] },
    trade: { speaker: 'PROFESSOR QUILL', line: 'A clean lens for a flower-shaped key. A fair exchange, if you have one in your satchel.', choices: [['Offer polished lens', 'end', 'polishedLens'], ['Not yet. One more question.', 'start']] }
  },
  gardener: {
    start: { speaker: 'MOSS · GARDENER No. 7', line: 'Sorry, little sprout. I was dreaming of a garden that grew by itself. Terrible dream. Nobody needed me.', choices: [
      ['What would cheer you up?', 'seeds'], ['How do I recover the water gear?', 'water'], ['Why does the garden need a keeper?', 'keeper'], ['Rest a moment, Moss.', 'end']
    ] },
    seeds: { speaker: 'MOSS · GARDENER No. 7', line: 'Moonflower seeds. There’s a pod on the grotto bench. Bring me those, and you can have my magnet. I’ve been saving it for a rainy day.', choices: [['Offer moonflower seeds', 'end', 'seeds'], ['I’ll look for them.', 'end'], ['Another question…', 'start']] },
    water: { speaker: 'MOSS · GARDENER No. 7', line: 'Magnet on copper wire. Lower it into the grotto pond. That’s how I fish for dropped spanners. Much kinder than draining someone’s home.', choices: [['Could I borrow a magnet?', 'seeds'], ['Thank you, Moss.', 'end']] },
    keeper: { speaker: 'MOSS · GARDENER No. 7', line: 'Because growing is easy. Noticing what needs help… that takes someone who cares. You noticed my empty seed pot. That’s a good start.', choices: [['What about the boiler?', 'boiler'], ['I’ll remember that.', 'end']] },
    boiler: { speaker: 'MOSS · GARDENER No. 7', line: 'The valve is seized. Your wrench will be, too. Oil the tool before you touch the valve. Warm roots, happy leaves. It’s a very small philosophy.', choices: [['A good one.', 'end'], ['One more thing…', 'start']] }
  }
};
export function dialogueNode(npc, node = 'start') { return DIALOGUE[npc]?.[node]; }
