from pathlib import Path
path = Path(r'frontend-id-transportes/src/components/delivery/DeliveryUpload.tsx')
lines = path.read_text(encoding='utf-8').splitlines()
needle = '        client_address: structuredData.destinatario.endereco,'
if needle not in lines:
    raise SystemExit('client_address line not found')
idx = lines.index(needle)
insert_lines = [
    '        client_cnpj: structuredData.destinatario.cnpj_cpf,',
    '        merchandise_value: structuredData.valores.valor_total_nota,',
    '        volume: structuredData.volumes.quantidade'
]
for offset, new_line in enumerate(insert_lines, start=1):
    lines.insert(idx + offset, new_line)
path.write_text('\n'.join(lines) + '\n', encoding='utf-8')
