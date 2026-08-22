import os
import re

css_path = 'src/App.css'
with open(css_path, 'r') as f:
    content = f.read()

# Define section boundaries
sections = {
    'topbar': (r'/\* ═══════════════════════════════════════════════════════\s*TOPBAR', r'/\* ═══════════════════════════════════════════════════════\s*SHARED'),
    'shared': (r'/\* ═══════════════════════════════════════════════════════\s*SHARED', r'/\* ═══════════════════════════════════════════════════════\s*HERO'),
    'home': (r'/\* ═══════════════════════════════════════════════════════\s*HERO', r'/\* ═══════════════════════════════════════════════════════\s*DASHBOARD PAGE'),
    'dashboard': (r'/\* ═══════════════════════════════════════════════════════\s*DASHBOARD PAGE', r'/\* ═══════════════════════════════════════════════════════\s*SIMPLE PAGES'),
    'docs': (r'/\* ═══════════════════════════════════════════════════════\s*DOCS PAGE', r'$'),
}

extracted = {}

for name, (start_regex, end_regex) in sections.items():
    start_match = re.search(start_regex, content)
    if not start_match:
        print(f"Start not found for {name}")
        continue
    
    end_match = re.search(end_regex, content[start_match.start() + 10:])
    
    if end_match:
        section_content = content[start_match.start():start_match.start() + 10 + end_match.start()]
    else:
        section_content = content[start_match.start():]
        
    extracted[name] = section_content

    # Remove from original
    content = content.replace(section_content, '')

# Write extracted files
os.makedirs('src/components', exist_ok=True)
with open('src/components/Topbar.css', 'w') as f: f.write(extracted.get('topbar', ''))
with open('src/components/HomePage.css', 'w') as f: f.write(extracted.get('shared', '') + "\n" + extracted.get('home', ''))
with open('src/components/ChatPage.css', 'w') as f: f.write(extracted.get('dashboard', ''))
with open('src/components/DocsPage.css', 'w') as f: f.write(extracted.get('docs', ''))

# Rewrite App.css with remaining base styles
with open('src/App.css', 'w') as f: f.write(content)
print("Splitting complete")
