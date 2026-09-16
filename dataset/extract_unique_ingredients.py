import json
import re
import os

input_file = "archive/2_Recipe_json.json"
output_file = "unique_ingredients.json"

# Common measurement words and descriptors to remove
measurements = [
    r'\bcups?\b', r'\btablespoons?\b', r'\btbsp\b', r'\bteaspoons?\b', r'\btsp\b',
    r'\bounces?\b', r'\boz\b', r'\bpounds?\b', r'\blbs?\b', r'\bpints?\b', r'\bquarts?\b',
    r'\bgallons?\b', r'\bdash\b', r'\bpinch\b', r'\bcloves?\b', r'\bslices?\b',
    r'\bpackages?\b', r'\bcans?\b', r'\bjars?\b', r'\bbunches?\b', r'\bsprigs?\b',
    r'\bpieces?\b', r'\bhandfuls?\b', r'\bgrams?\b', r'\bg\b', r'\bkg\b', r'\bml\b', r'\bliters?\b',
    r'\bfluid\b', r'\bfl\b', r'\blarge\b', r'\bmedium\b', r'\bsmall\b', r'\bwhole\b', r'\bhalf\b',
    r'\bbox\b', r'\bboxes\b', r'\bbottle\b', r'\bbottles\b', r'\bbags?\b', r'\bear\b', r'\bears\b',
    r'\bhead\b', r'\bheads\b', r'\bpinch\b', r'\bpinches\b', r'\bdrops?\b', r'\bsplashes?\b'
]

descriptors = [
    r'\bchopped\b', r'\bdiced\b', r'\bminced\b', r'\bsliced\b', r'\bcrushed\b',
    r'\bpeeled\b', r'\bgrated\b', r'\bshredded\b', r'\bmelted\b', r'\bsoftened\b',
    r'\btoasted\b', r'\broasted\b', r'\bfresh\b', r'\bdried\b', r'\bground\b',
    r'\bfinely\b', r'\bthinly\b', r'\broughly\b', r'\bcoarsely\b', r'\bdivided\b',
    r'\bpacked\b', r'\bplus\b', r'\bor to taste\b', r'\bto taste\b', r'\boptional\b',
    r'\bhalved\b', r'\bquartered\b', r'\bseeded\b', r'\bsifted\b', r'\bbeaten\b',
    r'\bcut\b', r'\binto\b', r'\bcubed\b', r'\bmashed\b', r'\bthawed\b', r'\bdrained\b',
    r'\brinsed\b', r'\bcooked\b', r'\buncooked\b', r'\braw\b', r'\bfrozen\b', r'\bchilled\b',
    r'\bwarm\b', r'\bcold\b', r'\bhot\b', r'\bboiling\b', r'\bprepared\b', r'\bstore bought\b'
]

regex_remove = re.compile('|'.join(measurements + descriptors), re.IGNORECASE)

unique_ingredients = set()

def clean_ingredient(ing):
    # Remove contents inside parentheses
    ing = re.sub(r'\(.*?\)', '', ing)
    # Remove numbers and fractions (including unicode fractions like ¼)
    ing = re.sub(r'[\d\u00BC-\u00BE\u2150-\u215E/]+', '', ing)
    # Remove measurements and descriptors
    ing = regex_remove.sub('', ing)
    # Remove non-alphabetical characters at start/end and extra whitespace
    # Keep hyphens for things like "gluten-free"
    ing = re.sub(r'[^a-zA-Z\-]', ' ', ing)
    # normalize spaces
    ing = ' '.join(ing.split()).lower().strip()
    # remove leading/trailing hyphens
    ing = ing.strip('-')
    return ing

with open(input_file, 'r', encoding='utf-8') as f:
    for line in f:
        line = line.strip()
        if not line:
            continue
        try:
            recipe = json.loads(line)
            ingredients = recipe.get("ingredients", [])
            for ing in ingredients:
                cleaned = clean_ingredient(ing)
                # Ignore very short artifacts or common words left over
                if cleaned and len(cleaned) > 2 and cleaned not in ['and', 'or', 'for', 'the', 'a', 'an', 'with']:
                    unique_ingredients.add(cleaned)
        except json.JSONDecodeError:
            pass

# Convert to list and sort
sorted_ingredients = sorted(list(unique_ingredients))

with open(output_file, 'w', encoding='utf-8') as f_out:
    json.dump(sorted_ingredients, f_out, indent=2)

print(f"Extracted {len(sorted_ingredients)} unique ingredients.")
