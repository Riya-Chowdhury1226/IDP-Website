
import os

root_dir = r"c:\xampp\htdocs\sharmin_idp_january\idp"

replacements = {
    "ðŸŽ¯": '<i class="fas fa-bullseye"></i>',
    "ðŸ’°": '<i class="fas fa-money-bill-wave"></i>',
    "ðŸ «": '<i class="fas fa-university"></i>',
    "ðŸ¤–": '<i class="fas fa-robot"></i>',
    "ðŸ› ï¸ ": '<i class="fas fa-tools"></i>',
    "ðŸ’»": '<i class="fas fa-laptop-code"></i>',
    "ðŸ“Š": '<i class="fas fa-chart-line"></i>',
    "âš™ï¸ ": '<i class="fas fa-cogs"></i>',
    "ðŸ¥": '<i class="fas fa-user-md"></i>',
    "âš–ï¸ ": '<i class="fas fa-balance-scale"></i>',
    "ðŸŽ¨": '<i class="fas fa-palette"></i>',
    "ðŸ› ": '<i class="fas fa-tools"></i>', 
    "âš™": '<i class="fas fa-cogs"></i>', 
    "âš–": '<i class="fas fa-balance-scale"></i>',
    # Flags - Remove them
    "ðŸ‡ºðŸ‡¸": "",
    "ðŸ‡¬ðŸ‡§": "",
    "ðŸ‡¨ðŸ‡¦": "",
    "ðŸ‡¦ðŸ‡º": "",
    "ðŸ‡©ðŸ‡ª": "",
    "ðŸ‡³ðŸ‡¿": "",
    "ðŸ‡®ðŸ‡³": "" # India if present
}

extensions = ['.html', '.php', '.js']

for subdir, dirs, files in os.walk(root_dir):
    if 'node_modules' in subdir or '.git' in subdir:
        continue
        
    for file in files:
        if not any(file.lower().endswith(ext) for ext in extensions):
            continue
            
        filepath = os.path.join(subdir, file)
        
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            new_content = content
            modified = False
            
            for bad, good in replacements.items():
                if bad in new_content:
                    new_content = new_content.replace(bad, good)
                    modified = True
            
            if modified:
                print(f"Fixing: {file}")
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                    
        except UnicodeDecodeError:
            print(f"Skipping binary/bad encoding: {file}")
        except Exception as e:
            print(f"Error processing {file}: {e}")

print("Done.")
