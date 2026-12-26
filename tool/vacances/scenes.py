"""Les 144 illustrations des cahiers, commandées à Lovable : 24 par classe (5 révisions, 9 leçons, 8 activités, la rentrée, les parents)."""
from activites import ACTIVITES

LECONS = {
    'cp': ['reading a big picture book together under a beach umbrella', 'counting seashells lined up on the sand', 'sticking picture cards on a big board with a bird, a flower and a star', 'sharing cookies on plates at a small table', 'watching a seed grow into a plant in a pot with a watering can',
           'a child jumping, one running and one singing with the rabbit as conductor', 'building a tower with wooden cubes, bars of ten and big square plates', 'arranging strawberries in equal rows on plates', 'looking at a big round wall clock without numbers',
           'pointing at a seagull, a crab and a ball on the beach', 'hugging and laughing together, one child holding a bucket', 'stacking coloured wooden blocks in two columns on a desk', 'drawing a triangle, a square and a circle in the sand with sticks', 'watching a chick hatching from an egg next to a kitten and its mother'],
    'ce1': ['bees flying around while the children act out verbs in a garden', 'selling vegetables at a small garden market stall with coins', 'comparing one flower and a bunch of flowers', 'weighing apples on an old scale and measuring a plant with a ruler', 'observing a bee on a flower with a magnifying glass',
            'imagining a future garden in a dreamy thought cloud', 'filling big jars with many many seeds', 'sharing cherries fairly between three bowls', 'discovering prehistoric cave paintings of horses with a torch lamp',
            'looking at an old family photo album with nostalgia', 'butterflies flying together while the rabbit conducts them', 'planting seedlings in perfect rows and columns in a vegetable garden', 'cutting a round tart into equal quarters', 'melting snow, a river and clouds in one sunny landscape'],
    'ce2': ['telling stories around a camping lantern in front of a tent', 'counting supplies before a hike, backpacks open', 'writing in a travel journal in front of a mountain lake', 'weighing a backpack and looking at a wrist watch at the trailhead', 'looking at a globe on a rock in the mountains',
            'showing boot footprints on the snowy trail behind them', 'cutting a pizza in equal slices at a campsite', 'admiring a huge starry sky above snowy mountains', 'meeting a friendly Gallic village with thatched houses',
            'pitching a tent together', 'admiring a wide valley with hanging bridge and a waterfall', 'measuring a very long stick with a big folding ruler', 'laying square tiles to cover a rectangle on the ground', 'watching a grasshopper, a frog and a heron near a pond'],
    'cm1': ['the captain pointing at the parts of a sailing boat', 'counting crates of oranges on a harbour dock', 'writing a ship log by the light of a lantern in a cabin', 'measuring distances on a sea chart with a compass divider', 'looking at the ocean with old monuments of France on the horizon',
            'a sudden storm wave surprising the crew, dramatic but fun', 'buying a melon at a harbour market with coins', 'mixing lemonade in bigger and bigger jugs', 'visiting an old republican schoolroom with wooden desks and inkwells',
            'watching a boat already far away from the pier', 'linking two small boats together with a rope', 'sharing treasure coins into equal piles', 'building a boat hull with triangles and wooden cubes', 'lighting a small bulb with a battery and wires, wind turbines outside'],
    'cm2': ['looking through a telescope and taking notes', 'computing a rocket trajectory on a blackboard full of simple drawings', 'imagining landing on a strange colourful planet', 'in front of a planetarium with tickets in hand', 'floating in a model of the solar system',
            'meeting a winged horse and a Greek hero statue', 'cutting a moon-shaped cake into equal parts', 'balancing coloured balls on a big scale', 'visiting Egypt with pyramids and a scribe statue',
            'talking to each other through tin can phones under the stars', 'dressing up as astronauts in front of a mirror', 'comparing a small model rocket and a big rocket', 'drawing a big circle and a rectangle on the ground with a rope and stakes', 'filtering sandy water in a small science lab with safety goggles'],
    'sixieme': ['writing postcards in a train compartment', 'reading a train departure board with blank panels', 'describing the landscape seen through a train window', 'measuring a model railway track', 'visiting a street market in a sunny foreign city',
                'facing a medieval castle, one child wearing a knight helmet', 'reading a big thermometer in the snow, half cold and half warm', 'opening mystery boxes on a balance scale', 'visiting a cathedral being built in the Middle Ages with wooden cranes',
                'admiring a richly decorated old steam train', 'playing a comedy on a small theatre stage with red curtains', 'sorting stones into perfect rectangles and lines', 'folding paper triangles and flying a paper plane over a geometric floor', 'running up a hill, breathing fresh air, rosy cheeks'],
}
DEBUT = 'Wide 3:2 illustration, 1536x1024. Same 3D animated film style, same characters as in the reference image: the beige rabbit with round black glasses and green hoodie, and the same children with the same hair and hoodies. Scene: '
FIN = ' Bright summer light, warm colours, simple uncluttered background, everything important in the middle, faces visible and joyful, correct hands, children fully dressed for the activity. Original design. No text, no letters, no numbers, no logo, no fox.'


def prompts(cle):
    l = [f'{DEBUT}{s}.{FIN}' for s in LECONS[cle]]
    l += [f'{DEBUT}{a[8]}.{FIN}' for a in ACTIVITES[cle]]
    l.append(f'{DEBUT}arriving happily in front of a school gate with new backpacks in autumn light.{FIN}')
    l.append(f'{DEBUT}the children showing their notebook to their smiling mum and dad at a garden table, the rabbit clapping.{FIN}')
    assert len(l) == 24
    return l


if __name__ == '__main__':
    import json
    import sys
    json.dump({c: prompts(c) for c in LECONS}, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
