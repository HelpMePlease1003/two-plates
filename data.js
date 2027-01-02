// Built-in foods: name | kcal, protein, carbs, fat per 100 g | serving label | grams per serving
// Approximate values for generic foods; always editable in the app.
const FOODS = `Chicken breast, cooked|165|31|0|3.6|breast|170
Chicken thigh, cooked|209|26|0|10.9|thigh|115
Ground beef 90% lean, cooked|217|26|0|12|patty|85
Ground beef 80% lean, cooked|270|26|0|18|patty|85
Sirloin steak, cooked|206|29|0|9|steak|200
Ground turkey 93% lean, cooked|213|27|0|11.6|portion|113
Turkey breast, deli|104|17|4|2|3 slices|85
Pork loin, cooked|209|27|0|10|chop|145
Bacon, cooked|541|37|1.4|42|2 slices|16
Ham, sliced|145|21|1.5|6|3 slices|85
Salmon, cooked|206|22|0|12|fillet|170
Tuna, canned in water|116|26|0|0.8|can, drained|140
Cod, cooked|105|23|0|0.9|fillet|180
Shrimp, cooked|99|24|0.2|0.3|portion|85
Tofu, firm|144|17|3|9|portion|100
Tempeh|192|20|8|11|portion|100
Egg, whole|143|12.6|0.7|9.5|large egg|50
Egg whites|52|11|0.7|0.2|large white|33
Milk, whole|61|3.2|4.8|3.3|cup|244
Milk, 2%|50|3.3|4.8|2|cup|244
Milk, skim|34|3.4|5|0.1|cup|245
Almond milk, unsweetened|15|0.6|0.6|1.2|cup|240
Oat milk|48|0.8|6.7|2.1|cup|240
Greek yogurt, nonfat|59|10|3.6|0.4|cup|227
Greek yogurt, whole|97|9|4|5|cup|227
Cottage cheese, 2%|81|10.4|4.8|2.3|half cup|113
Cheddar cheese|403|23|3|33|slice|28
Mozzarella, part skim|254|24|2.8|16|portion|28
Parmesan, grated|420|29|14|28|15 ml tablespoon|5
Cream cheese|350|6|5.5|34|15 ml tablespoon|14.5
Butter|717|0.9|0.1|81|15 ml tablespoon|14
Whey protein powder|400|80|8|6|scoop|30
White rice, cooked|130|2.7|28|0.3|cup|158
Brown rice, cooked|123|2.7|25.6|1|cup|195
Pasta, cooked|158|5.8|31|0.9|cup|140
Quinoa, cooked|120|4.4|21.3|1.9|cup|185
Oats, dry|379|13|68|6.5|half cup|40
Bread, white|266|8.9|49|3.3|slice|28
Bread, whole wheat|252|12.5|43|3.5|slice|32
Bagel, plain|264|10.6|52|1.3|bagel|105
Tortilla, flour|304|8|50|7.6|8-inch tortilla|49
Tortilla, corn|218|5.7|45|2.9|tortilla|26
Potato, baked|93|2.5|21|0.1|medium potato|173
Sweet potato, baked|90|2|21|0.2|medium potato|114
French fries|312|3.4|41|15|medium serving|117
Granola|471|10|64|20|half cup|55
Corn flakes|357|7.5|84|0.4|cup|28
Rice cakes|387|8|82|2.8|cake|9
Popcorn, air-popped|387|13|78|4.5|cup|8
Black beans, cooked|132|8.9|23.7|0.5|half cup|86
Chickpeas, cooked|164|8.9|27.4|2.6|half cup|82
Lentils, cooked|116|9|20|0.4|half cup|99
Kidney beans, cooked|127|8.7|22.8|0.5|half cup|89
Edamame, shelled|121|12|8.9|5.2|half cup|78
Hummus|166|8|14|9.6|2 tablespoons|30
Peanut butter|588|25|20|50|2 tablespoons|32
Almond butter|614|21|19|56|2 tablespoons|32
Almonds|579|21|22|50|handful|28
Peanuts|567|26|16|49|handful|28
Walnuts|654|15|14|65|handful|28
Cashews|553|18|30|44|handful|28
Mixed nuts|607|20|21|54|handful|28
Chia seeds|486|17|42|31|15 ml tablespoon|12
Olive oil|884|0|0|100|15 ml tablespoon|13.5
Avocado|160|2|8.5|14.7|half avocado|75
Banana|89|1.1|22.8|0.3|medium banana|118
Apple|52|0.3|13.8|0.2|medium apple|182
Orange|47|0.9|11.8|0.1|orange|131
Strawberries|32|0.7|7.7|0.3|cup|152
Blueberries|57|0.7|14.5|0.3|cup|148
Raspberries|52|1.2|11.9|0.7|cup|123
Grapes|69|0.7|18|0.2|cup|151
Mango|60|0.8|15|0.4|cup|165
Pineapple|50|0.5|13|0.1|cup|165
Watermelon|30|0.6|7.6|0.2|cup|152
Dates, medjool|277|1.8|75|0.2|date|24
Raisins|299|3.1|79|0.5|small box|43
Broccoli, cooked|35|2.4|7.2|0.4|cup|156
Spinach, raw|23|2.9|3.6|0.4|cup|30
Green beans, cooked|35|1.9|7.9|0.3|cup|125
Carrots, raw|41|0.9|9.6|0.2|medium carrot|61
Bell pepper|31|1|6|0.3|pepper|119
Tomato|18|0.9|3.9|0.2|medium tomato|123
Cucumber|15|0.7|3.6|0.1|half cup|52
Lettuce, romaine|17|1.2|3.3|0.3|cup|47
Onion|40|1.1|9.3|0.1|medium onion|110
Mushrooms|22|3.1|3.3|0.3|cup|70
Zucchini, cooked|15|1.1|2.7|0.4|cup|180
Asparagus, cooked|22|2.4|4.1|0.2|half cup|90
Cauliflower|25|1.9|5|0.3|cup|107
Corn, cooked|96|3.4|21|1.5|ear|103
Peas, cooked|84|5.4|15.6|0.2|half cup|80
Pizza, cheese|266|11|33|10|slice|107
Hamburger, plain with bun|270|14|28|11|burger|100
Ketchup|101|1|27|0.1|15 ml tablespoon|17
Mayonnaise|680|1|0.6|75|15 ml tablespoon|14
Ranch dressing|430|1.3|6|45|2 tablespoons|30
Salsa|29|1.5|6.6|0.2|2 tablespoons|32
Honey|304|0.3|82|0|15 ml tablespoon|21
Maple syrup|260|0|67|0.1|15 ml tablespoon|20
Sugar|387|0|100|0|teaspoon|4
Jam|278|0.4|69|0.1|15 ml tablespoon|20
Dark chocolate 70%|598|7.8|46|43|3 squares|30
Milk chocolate|535|7.7|59|30|portion|40
Ice cream, vanilla|207|3.5|24|11|half cup|66
Potato chips|536|7|53|35|small bag|28
Cola|42|0|10.6|0|can|355
Orange juice|45|0.7|10.4|0.2|cup|248
Coffee, black|1|0.1|0|0|cup|237
Beer|43|0.5|3.6|0|can|355
Red wine|85|0.1|2.6|0|glass|147
Olive oil spray|884|0|0|100|1 second spray|1
Canola oil|884|0|0|100|15 ml tablespoon|13.8
Vegetable oil|884|0|0|100|15 ml tablespoon|13.8
Coconut oil|892|0|0|99|15 ml tablespoon|13.6
Sesame oil|884|0|0|100|teaspoon|4.5
Avocado oil|884|0|0|100|15 ml tablespoon|13.7
Beef mince, lean, cooked|217|26|0|12|portion|100
Chicken mince, cooked|189|23|0|10.9|portion|100
Lamb chop, cooked|294|25|0|21|chop|85
Lamb leg roast, cooked|258|26|0|16.5|portion|100
Kangaroo, cooked|150|30|0|2.5|fillet|125
Beef sausage, cooked|332|18|0.4|28|sausage|70
Barramundi, cooked|110|23|0|1.5|fillet|150
Prawns, cooked|99|24|0.2|0.3|portion|85
Ricotta|174|11.3|3|13|quarter cup|62
Feta|264|14|4|21|portion|28
Halloumi|320|21|2.5|25|2 slices|50
Cream, thickened|340|2.8|2.8|35.5|15 ml tablespoon|15
Sour cream|198|2.4|4.6|19|2 tablespoons|30
Soy milk|54|3.3|6|1.8|cup|243
Coconut milk, canned|197|2|2.8|21|quarter cup|57
Skim milk powder|362|36|52|0.8|quarter cup|30
Condensed milk, sweetened|321|7.9|54|8.7|15 ml tablespoon|19
Plain flour|364|10.3|76|1|cup|125
Self-raising flour|354|9.9|74|1|cup|125
Wholemeal flour|340|13|72|2.5|cup|120
Cornflour|381|0.3|91|0.1|15 ml tablespoon|8
Almond meal|590|21|20|51|quarter cup|28
Brown sugar|380|0.1|98|0|teaspoon|4.6
Icing sugar|389|0|100|0|15 ml tablespoon|8
Golden syrup|298|0.3|79|0|15 ml tablespoon|21
Cocoa powder, unsweetened|228|19.6|58|13.7|15 ml tablespoon|5.4
Baking powder|53|0|28|0|teaspoon|4.6
Breadcrumbs, dry|395|13.4|72|5.3|quarter cup|27
Couscous, cooked|112|3.8|23|0.2|cup|157
Rice noodles, cooked|108|1.8|24|0.2|cup|176
Egg noodles, cooked|138|4.5|25|2.1|cup|160
Wrap, white|304|8|50|7.6|wrap|60
Crumpet|178|6|36|0.8|crumpet|50
English muffin|227|8.9|44|1.7|muffin|57
Croissant|406|8.2|46|21|croissant|57
White rice, dry|365|7.1|80|0.7|quarter cup|46
Pasta, dry|371|13|75|1.5|portion|80
Vegemite|180|25.4|12|0.9|teaspoon|5
Soy sauce|53|8.1|4.9|0.6|15 ml tablespoon|16
Fish sauce|35|5|3.6|0|15 ml tablespoon|18
Oyster sauce|51|1.4|11|0.3|15 ml tablespoon|18
Sweet chilli sauce|220|0.5|53|0.3|15 ml tablespoon|19
Barbecue sauce|172|0.8|41|0.6|15 ml tablespoon|17
Tomato paste|82|4.3|19|0.5|15 ml tablespoon|16
Tomatoes, canned|21|0.9|4.7|0.1|half cup|120
Pasta sauce, tomato|50|1.4|8|1.5|half cup|128
Pesto, basil|450|5|6|45|15 ml tablespoon|16
Mustard|60|3.7|5.8|3.3|teaspoon|5
Balsamic vinegar|88|0.5|17|0|15 ml tablespoon|16
Lemon juice|22|0.4|6.9|0.2|15 ml tablespoon|15
Garlic|149|6.4|33|0.5|clove|3
Ginger, fresh|80|1.8|18|0.8|teaspoon, grated|2
Pumpkin, cooked|20|0.7|4.9|0.1|cup|245
Capsicum, red|31|1|6|0.3|capsicum|119
Kale, raw|35|2.9|4.4|1.5|cup|21
Cabbage, raw|25|1.3|5.8|0.1|cup|89
Eggplant, cooked|35|0.8|8.7|0.2|cup|99
Beetroot, canned|31|0.9|7.2|0.1|half cup|85
Baked beans|94|5|21|0.4|half cup|127
Tahini|595|17|21|54|15 ml tablespoon|15
Kiwifruit|61|1.1|14.7|0.5|kiwifruit|69
Pear|57|0.4|15|0.1|medium pear|178
Peach|39|0.9|9.5|0.3|medium peach|150
Mandarin|53|0.8|13|0.3|mandarin|88
Rockmelon|34|0.8|8.2|0.2|cup|160
Sports drink|26|0|6.4|0|bottle|600
Latte, whole milk|54|2.9|4.3|2.9|regular cup|240
Flat white, whole milk|56|3|4.4|3.1|regular cup|240
Vodka, gin or rum, 40%|231|0|0|0|30 ml shot|28
White wine|82|0.1|2.6|0|glass|147`.split('\n').map((l, i) => {
  const [n, k, p, c, f, s, g] = l.split('|');
  return { id: 'b' + i, n, k: +k, p: +p, c: +c, f: +f, s, g: +g };
});
// Splits, exercises and order follow how Olympia winners train. Sets are cut to what studies support for most people:
// about 10 to 20 a week for each big muscle. Ids come from the position here and are saved in people's plans, so only add at the end.
const PROGRAMS = [
  ['Full body A', [['Back squat', 3, 6], ['Barbell bench press', 3, 6], ['Barbell row', 3, 8], ['Lying leg curl', 2, 12], ['Lateral raise', 2, 12], ['Barbell curl', 2, 10], ['Triceps pushdown', 2, 12]]],
  ['Full body B', [['Romanian deadlift', 3, 8], ['Overhead press', 3, 8], ['Lat pulldown', 3, 10], ['Leg press', 3, 10], ['Cable fly', 2, 12], ['Face pull', 2, 15], ['Standing calf raise', 2, 12]]],
  ['Upper A', [['Barbell bench press', 4, 6], ['Barbell row', 4, 8], ['Seated dumbbell press', 3, 8], ['Lat pulldown', 3, 10], ['Lateral raise', 3, 12], ['Barbell curl', 3, 10], ['Skull crusher', 3, 10]]],
  ['Lower A', [['Back squat', 4, 6], ['Romanian deadlift', 3, 8], ['Leg press', 3, 10], ['Lying leg curl', 3, 12], ['Standing calf raise', 4, 12], ['Cable crunch', 3, 12]]],
  ['Push A', [['Barbell bench press', 4, 6], ['Incline dumbbell press', 3, 10], ['Cable fly', 3, 12], ['Seated dumbbell press', 3, 8], ['Lateral raise', 4, 12], ['Triceps pushdown', 3, 12]]],
  ['Pull A', [['Barbell row', 4, 8], ['Pull-up', 3, 8], ['Seated cable row', 3, 10], ['Face pull', 3, 15], ['Barbell curl', 3, 10], ['Hammer curl', 2, 12]]],
  ['Legs A', [['Back squat', 4, 6], ['Leg press', 3, 10], ['Romanian deadlift', 3, 8], ['Leg extension', 3, 12], ['Lying leg curl', 3, 12], ['Standing calf raise', 4, 12]]],
  ['Push B', [['Incline barbell press', 4, 8], ['Machine chest press', 3, 10], ['Pec deck', 3, 15], ['Machine shoulder press', 3, 10], ['Cable lateral raise', 4, 15], ['Skull crusher', 3, 10]]],
  ['Pull B', [['T-bar row', 4, 8], ['Lat pulldown', 3, 10], ['Dumbbell row', 3, 10], ['Reverse pec deck', 3, 15], ['Barbell shrug', 2, 12], ['Incline curl', 3, 10], ['Cable curl', 2, 12]]],
  ['Legs B', [['Hack squat', 4, 8], ['Stiff-leg deadlift', 3, 10], ['Hip thrust', 3, 10], ['Seated leg curl', 3, 12], ['Leg extension', 3, 15], ['Seated calf raise', 4, 15], ['Hanging leg raise', 3, 10]]],
  ['Upper B', [['Incline dumbbell press', 4, 8], ['Pull-up', 3, 8], ['Chest-supported row', 3, 10], ['Pec deck', 3, 12], ['Cable lateral raise', 3, 15], ['Incline curl', 3, 10], ['Triceps pushdown', 3, 12]]],
  ['Lower B', [['Hack squat', 4, 8], ['Hip thrust', 3, 10], ['Bulgarian split squat', 3, 10], ['Seated leg curl', 3, 12], ['Leg extension', 3, 15], ['Seated calf raise', 4, 15], ['Hanging leg raise', 3, 10]]],
  ['Full body C', [['Hack squat', 3, 8], ['Incline dumbbell press', 3, 8], ['Seated cable row', 3, 10], ['Hip thrust', 3, 10], ['Cable lateral raise', 2, 15], ['Hammer curl', 2, 12], ['Overhead triceps extension', 2, 12]]],
  // Beginner, from p13: machines and dumbbells, every muscle twice a week, 2 or 3 sets each.
  ['Full body A', [['Leg press', 3, 10], ['Machine chest press', 3, 10], ['Seated cable row', 3, 10], ['Lying leg curl', 2, 12], ['Plank', 2, 20]]],
  ['Full body B', [['Goblet squat', 3, 10], ['Lat pulldown', 3, 10], ['Dumbbell bench press', 3, 10], ['Dumbbell Romanian deadlift', 2, 10], ['Machine shoulder press', 2, 10]]],
  ['Full body C', [['Leg press', 3, 10], ['Incline dumbbell press', 3, 10], ['Machine row', 3, 10], ['Seated leg curl', 2, 12], ['Dead bug', 2, 10]]],
  ['Upper A', [['Machine chest press', 3, 10], ['Seated cable row', 3, 10], ['Machine shoulder press', 2, 10], ['Lat pulldown', 2, 10], ['Dumbbell curl', 2, 12], ['Triceps pushdown', 2, 12]]],
  ['Lower A', [['Leg press', 3, 10], ['Dumbbell Romanian deadlift', 3, 10], ['Leg extension', 2, 12], ['Seated leg curl', 2, 12], ['Standing calf raise', 2, 12], ['Plank', 2, 20]]],
  ['Upper B', [['Dumbbell bench press', 3, 10], ['Lat pulldown', 3, 10], ['Machine row', 2, 10], ['Lateral raise', 2, 12], ['Hammer curl', 2, 12], ['Overhead triceps extension', 2, 12]]],
  ['Lower B', [['Goblet squat', 3, 10], ['Glute bridge', 3, 12], ['Leg press', 2, 12], ['Lying leg curl', 2, 12], ['Seated calf raise', 2, 12], ['Dead bug', 2, 10]]],
  // Intermediate, from p20: the big barbell lifts come in, with more sets than beginner and fewer than advanced.
  ['Full body A', [['Back squat', 3, 8], ['Barbell bench press', 3, 8], ['Seated cable row', 3, 10], ['Lying leg curl', 2, 12], ['Lateral raise', 2, 12], ['Triceps pushdown', 2, 12]]],
  ['Full body B', [['Romanian deadlift', 3, 8], ['Incline dumbbell press', 3, 10], ['Lat pulldown', 3, 10], ['Leg press', 3, 10], ['Dumbbell curl', 2, 12], ['Cable crunch', 2, 12]]],
  ['Full body C', [['Hack squat', 3, 10], ['Seated dumbbell press', 3, 10], ['Dumbbell row', 3, 10], ['Hip thrust', 2, 10], ['Pec deck', 2, 12], ['Hammer curl', 2, 12]]],
  ['Upper A', [['Barbell bench press', 4, 8], ['Barbell row', 3, 8], ['Seated dumbbell press', 3, 10], ['Lat pulldown', 2, 10], ['Barbell curl', 2, 10], ['Triceps pushdown', 2, 12]]],
  ['Lower A', [['Back squat', 3, 8], ['Romanian deadlift', 3, 8], ['Leg extension', 2, 12], ['Lying leg curl', 2, 12], ['Standing calf raise', 3, 12], ['Cable crunch', 2, 12]]],
  ['Upper B', [['Incline dumbbell press', 4, 10], ['Lat pulldown', 3, 10], ['Seated cable row', 3, 10], ['Lateral raise', 3, 12], ['Hammer curl', 2, 12], ['Overhead triceps extension', 2, 12]]],
  ['Lower B', [['Leg press', 3, 10], ['Hip thrust', 3, 10], ['Seated leg curl', 3, 12], ['Leg extension', 2, 12], ['Seated calf raise', 3, 15], ['Hanging knee raise', 2, 10]]],
  ['Push', [['Barbell bench press', 3, 8], ['Seated dumbbell press', 3, 10], ['Cable fly', 2, 12], ['Lateral raise', 3, 12], ['Triceps pushdown', 3, 12]]],
  ['Pull', [['Barbell row', 3, 8], ['Lat pulldown', 3, 10], ['Face pull', 2, 15], ['Barbell curl', 3, 10], ['Hammer curl', 2, 12]]],
  ['Legs', [['Back squat', 3, 8], ['Romanian deadlift', 3, 8], ['Leg press', 2, 10], ['Lying leg curl', 2, 12], ['Standing calf raise', 3, 12]]]
].map(([n, x], i) => ({ id: 'p' + i, n, x, built: 1, level: i < 13 ? 3 : i < 20 ? 1 : 2 })); // level: 1 beginner, 2 intermediate, 3 advanced
// Grams per ml, so liquids and powders can be measured by volume.
const DENSITY = Object.fromEntries(`Olive oil:.913 Canola oil:.92 Vegetable oil:.92 Coconut oil:.92 Sesame oil:.92 Avocado oil:.92 Milk, whole:1.03 Milk, 2%:1.03 Milk, skim:1.035 Almond milk, unsweetened:1.01 Oat milk:1.01 Soy milk:1.03 Coconut milk, canned:.97 Cream, thickened:1 Sour cream:.97 Greek yogurt, nonfat:.96 Greek yogurt, whole:.96 Cottage cheese, 2%:.95 Ricotta:1.04 Butter:.95 Cream cheese:.98 Condensed milk, sweetened:1.29 Honey:1.42 Maple syrup:1.32 Golden syrup:1.42 Jam:1.35 Sugar:.85 Brown sugar:.93 Icing sugar:.5 Plain flour:.53 Self-raising flour:.53 Wholemeal flour:.51 Cornflour:.54 Almond meal:.45 Cocoa powder, unsweetened:.36 Baking powder:.93 Skim milk powder:.5 Breadcrumbs, dry:.46 White rice, dry:.78 White rice, cooked:.67 Brown rice, cooked:.82 Quinoa, cooked:.78 Oats, dry:.34 Peanut butter:1.08 Almond butter:1.06 Tahini:1.01 Mayonnaise:.93 Ketchup:1.15 Ranch dressing:1 Salsa:1.08 Hummus:1.01 Soy sauce:1.08 Fish sauce:1.2 Oyster sauce:1.22 Sweet chilli sauce:1.28 Barbecue sauce:1.15 Tomato paste:1.08 Tomatoes, canned:1.01 Pasta sauce, tomato:1.08 Pesto, basil:1.05 Mustard:1.01 Balsamic vinegar:1.06 Lemon juice:1.02 Chia seeds:.81 Cola:1.04 Orange juice:1.05 Coffee, black:1 Beer:1.01 Red wine:.99 White wine:.99 Sports drink:1.02 Latte, whole milk:1.02 Flat white, whole milk:1.02 Vodka, gin or rum, 40%:.94`.split(/(?<=:[\d.]+) /).map(x => [x.slice(0, x.lastIndexOf(':')), +x.slice(x.lastIndexOf(':') + 1)]));
for (const f of FOODS) if (DENSITY[f.n]) f.d = DENSITY[f.n];
// Other names for the same thing, so either spelling finds it.
const ALIAS = { capsicum: 'pepper', coriander: 'cilantro', rocket: 'arugula', prawn: 'shrimp', prawns: 'shrimp', mince: 'ground', beetroot: 'beet', rockmelon: 'cantaloupe', cornflour: 'cornstarch', aubergine: 'eggplant', courgette: 'zucchini', yoghurt: 'yogurt', biscuit: 'cookie', biscuits: 'cookies', lollies: 'candies', wholemeal: 'whole wheat', chilli: 'chili', porridge: 'oatmeal', kiwifruit: 'kiwi', sultanas: 'raisins', skim: 'nonfat', wholegrain: 'whole-grain', mandarin: 'tangerine', chips: 'fries', ketchup: 'tomato sauce', yogurt: 'yoghurt' };
// Weekly plans: each day is a ready-made workout from PROGRAMS, or '' for rest. Last is the level. Ids are saved on phones, and the first one is the fallback.
const PLANS = [
  ['ppl', 'Push, Pull, Legs', ['p4', 'p5', 'p6', '', 'p7', 'p8', 'p9'], 3],
  ['ul', 'Upper, Lower', ['p2', 'p3', '', 'p10', 'p11', '', ''], 3],
  ['fb', 'Full Body', ['p0', '', 'p1', '', 'p12', '', ''], 3],
  ['a2', 'Full Body, 2 days', ['p0', '', '', 'p1', '', '', ''], 3],
  ['a5', '5 Day Split', ['p4', 'p5', 'p6', '', 'p10', 'p11', ''], 3],
  ['b2', 'Full Body, 2 days', ['p13', '', '', 'p14', '', '', ''], 1],
  ['b3', 'Full Body', ['p13', '', 'p14', '', 'p15', '', ''], 1],
  ['b4', 'Upper, Lower', ['p16', 'p17', '', 'p18', 'p19', '', ''], 1],
  ['i2', 'Full Body, 2 days', ['p20', '', '', 'p21', '', '', ''], 2],
  ['i3', 'Full Body', ['p20', '', 'p21', '', 'p22', '', ''], 2],
  ['i4', 'Upper, Lower', ['p23', 'p24', '', 'p25', 'p26', '', ''], 2],
  ['i5', '5 Day Split', ['p27', 'p28', 'p29', '', 'p25', 'p26', ''], 2]
];
const LEVELS = [[1, 'Beginner', 'New to lifting, or back after a long break'], [2, 'Intermediate', 'Lifting most weeks for 6 months or more'], [3, 'Advanced', 'Lifting steadily for 2 years or more']];
// Which ready-made workouts each level gets when picking by type. Beginners have no push, pull and legs days of their own, so they get the intermediate ones.
const PACKS = { 1: { ppl: [27, 28, 29], ul: [16, 18, 17, 19], fb: [13, 14, 15] }, 2: { ppl: [27, 28, 29], ul: [23, 25, 24, 26], fb: [20, 21, 22] }, 3: { ppl: [4, 7, 5, 8, 6, 9], ul: [2, 10, 3, 11], fb: [0, 1, 12] } };
// Kept off the live app until the owner says so. Workouts from this position on belong only to these splits.
const KILBO_READY = false; // the new name and logo show only in Test until this is true. Change it only when the owner says to release Kilbo
const NOTLIVE = { plans: [], from: 30 }; // none right now
// Short sessions to start any time: name, level 1 to 3, exercises as [name, sets, reps].
const SESSIONS = [
  ['Short on time', [
    ['Whole body, three moves', 1, [['Goblet squat', 3, 10], ['Dumbbell row', 3, 10], ['Dumbbell bench press', 3, 10]]],
    ['Quick arms', 1, [['Dumbbell curl', 3, 12], ['Overhead triceps extension', 3, 12], ['Hammer curl', 2, 12]]],
    ['Quick legs', 2, [['Leg press', 3, 12], ['Romanian deadlift', 3, 10], ['Standing calf raise', 2, 15]]]]],
  ['No equipment', [
    ['Bodyweight basics', 1, [['Bodyweight squat', 3, 15], ['Push-up', 3, 10], ['Reverse lunge', 3, 10], ['Glute bridge', 3, 15]]],
    ['Core at home', 1, [['Dead bug', 3, 10], ['Crunch', 3, 15], ['Lying leg raise', 3, 10], ['Bird dog', 2, 10]]],
    ['Bodyweight sweat', 2, [['Burpee', 4, 8], ['Mountain climber', 4, 20], ['Bodyweight squat', 4, 20], ['Push-up', 4, 10]]]]]
].map(([c, l], i) => [c, l.map(([n, lv, x], j) => ({ id: `s${i + 1}${j}`, n, lv, x, built: 1 }))]); // s0 ids belong to RETIRED
// No longer offered, but a custom split made earlier may still use them.
const RETIRED = [
  ['Whole body warm-up', [['Jumping jack', 1, 30], ['Bodyweight squat', 2, 10], ['Glute bridge', 2, 10], ['Bird dog', 1, 10], ['Incline push-up', 1, 10]]],
  ['Shoulder warm-up', [['Face pull', 2, 15], ['Rear delt fly', 2, 12], ['Incline push-up', 2, 10]]],
  ['Hip and knee warm-up', [['Glute bridge', 2, 12], ['Standing leg abduction', 2, 12], ['Bodyweight squat', 2, 10]]]
].map(([n, x], j) => ({ id: `s0${j}`, n, lv: 1, x, built: 1 }));
SESSIONS.push(['Full gym', PROGRAMS]);
