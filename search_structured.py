from pathlib import Path
text = Path('backend-id-transportes/services/deliveries-routes-service/index.js').read_text(encoding='utf-8', errors='ignore')
print(text.count('structured'))
