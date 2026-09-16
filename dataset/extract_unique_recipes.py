import json
import os

input_file = "archive/2_Recipe_json.json"
output_file = "unique_recipes.json"

seen_titles = set()
unique_count = 0
duplicate_count = 0

print(f"Reading from {input_file}...")

with open(input_file, 'r', encoding='utf-8') as f_in, \
     open(output_file, 'w', encoding='utf-8') as f_out:
    
    for line in f_in:
        line = line.strip()
        if not line:
            continue
        try:
            recipe = json.loads(line)
            title = recipe.get("recipe_title")
            if title and title not in seen_titles:
                seen_titles.add(title)
                f_out.write(json.dumps(recipe) + '\n')
                unique_count += 1
            else:
                duplicate_count += 1
        except json.JSONDecodeError:
            print(f"Failed to parse line: {line[:50]}")

print(f"Extraction complete.")
print(f"Unique recipes extracted: {unique_count}")
print(f"Duplicates ignored: {duplicate_count}")
print(f"Saved to {output_file}")
