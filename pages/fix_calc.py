
import os

target_file = r"c:\xampp\htdocs\sharmin_idp_january\idp\pages\cost-calculator.html"

replacements = {
    "Â£": "£",
    "â‚¬": "€",
    "â‰ˆ": "≈",
    # Option emojis
    "ðŸŽ“": "",
    "ðŸ“š": "",
    "ðŸ”¬": "",
    # Flag emojis in script
    "ðŸ‡ªðŸ‡º": "",
    "ðŸ‡§ðŸ‡©": "",
    # Clean up any leftover artifacts
    "ðŸ’±": '<i class="fas fa-coins"></i>', # Line 409
    "ðŸŒ ": '<i class="fas fa-globe"></i>',  # Line 426
    "ðŸ’¡": '<i class="fas fa-lightbulb"></i>' # Line 473
}

try:
    with open(target_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    new_content = content
    for bad, good in replacements.items():
        new_content = new_content.replace(bad, good)
        
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write(new_content)
        
    print("Fixed cost-calculator.html")

except Exception as e:
    print(f"Error: {e}")
