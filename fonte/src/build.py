# Gera o site da clínica a partir do conteúdo em ../conteudo/*.json
#   python3 src/build.py           -> ../site/ (pronto para GitHub Pages ou qualquer hospedagem estática)
# Para mudar textos, médicos, especialidades, telefone ou horários, edite só os arquivos de conteudo/ e rode de novo.
import json, os, re, shutil, hashlib, urllib.request
from urllib.parse import urlparse
from jinja2 import Environment, FileSystemLoader, select_autoescape

D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(D); O = os.path.join(R, 'site')
ler = lambda n: json.load(open(os.path.join(R, 'conteudo', n + '.json'), encoding='utf-8'))
c, esp, equipe, p = ler('clinica'), ler('especialidades'), ler('equipe'), ler('paginas')
# {nome} e {nome_completo} nos textos viram o nome da clínica: trocar o nome é só editar clinica.json
def troca(o):
    if isinstance(o, str): return o.replace('{nome_completo}', c['nome_completo']).replace('{nome}', c['nome'])
    if isinstance(o, list): return [troca(x) for x in o]
    if isinstance(o, dict): return {k: troca(v) for k, v in o.items()}
    return o
p = troca(p)

por_slug = {m['slug']: m for m in equipe}
medico_de = {}
for m in equipe: medico_de.setdefault(m['especialidade'], m)
faltando = [e['slug'] for e in esp if e['slug'] not in medico_de]
if faltando: raise SystemExit('Especialidade sem médico em equipe.json: ' + ', '.join(faltando))
diretor = por_slug[c['diretor_tecnico']]

# fontes (baixadas uma vez e guardadas em src/fontes/)
F = os.path.join(D, 'fontes'); os.makedirs(F, exist_ok=True)
FONTES = {'outfit': 'Outfit:wght@300..600', 'nunito': 'Nunito+Sans:wght@400..800'}
for nome, fam in FONTES.items():
    alvo = os.path.join(F, nome + '.woff2')
    if os.path.exists(alvo): continue
    ua = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36'}
    css = urllib.request.urlopen(urllib.request.Request('https://fonts.googleapis.com/css2?family=' + fam + '&display=swap', headers=ua)).read().decode()
    url = re.search(r'/\* latin \*/\s*@font-face\s*{[^}]*url\((https://[^)]+)\)', css).group(1)
    open(alvo, 'wb').write(urllib.request.urlopen(urllib.request.Request(url, headers=ua)).read())

# schema.org (SEO local)
ESPEC = {'clinica-medica': 'PrimaryCare', 'cardiologia': 'Cardiovascular', 'dermatologia': 'Dermatology', 'ginecologia': 'Gynecologic',
         'pediatria': 'Pediatric', 'ortopedia': 'Musculoskeletal', 'endocrinologia': 'Endocrine'}
clinica_ld = {
  '@type': 'MedicalClinic', '@id': c['url'] + '#clinica', 'name': c['nome_completo'], 'url': c['url'], 'image': c['url'] + 'og.jpg',
  'telephone': c['telefone_link'], 'email': c['email'], 'priceRange': '$$', 'isAcceptingNewPatients': True,
  'address': {'@type': 'PostalAddress', 'streetAddress': c['endereco'] + ', ' + c['complemento'], 'addressLocality': c['cidade'], 'addressRegion': c['uf'], 'postalCode': c['cep'], 'addressCountry': 'BR'},
  'geo': {'@type': 'GeoCoordinates', 'latitude': c['geo']['lat'], 'longitude': c['geo']['lng']},
  'openingHoursSpecification': [{'@type': 'OpeningHoursSpecification', 'dayOfWeek': h['schema'], 'opens': h['abre'], 'closes': h['fecha']} for h in c['horarios']],
  'medicalSpecialty': [ESPEC[e['slug']] for e in esp if e['slug'] in ESPEC],
  'availableService': [{'@type': 'MedicalSpecialty', 'name': e['nome']} for e in esp],
  'employee': [{'@type': 'Person', 'name': m['nome'], 'jobTitle': m['titulo'], 'identifier': m['crm']} for m in equipe],
}
MENU = [('', 'Início'), ('sobre', 'Sobre'), ('especialidades', 'Especialidades'), ('equipe', 'Equipe'), ('contato', 'Contato')]

env = Environment(loader=FileSystemLoader(os.path.join(D, 'templates')), autoescape=select_autoescape(['html']), trim_blocks=True, lstrip_blocks=True)
versao = hashlib.md5(b''.join(open(os.path.join(D, f), 'rb').read() for f in ('estilo.css', 'site.js', 'ceu.js'))).hexdigest()[:8]

shutil.rmtree(O, ignore_errors=True); os.makedirs(os.path.join(O, 'assets', 'fonts'))
shutil.copytree(os.path.join(R, 'assets', 'img'), os.path.join(O, 'assets', 'img'))
shutil.copytree(os.path.join(R, 'assets', 'nuvens'), os.path.join(O, 'assets', 'nuvens'))
# versões menores das fotos: -p (cards pequenos) e -m (foto do topo no celular)
from PIL import Image
for m in equipe:
    im = Image.open(os.path.join(R, 'assets', 'img', m['foto']))
    for suf, alt in (('-p', 520),):
        if im.height > alt: im.resize((round(im.width * alt / im.height), alt), Image.LANCZOS).save(os.path.join(O, 'assets', 'img', m['foto'].replace('.webp', suf + '.webp')), quality=78, method=6)
        else: im.save(os.path.join(O, 'assets', 'img', m['foto'].replace('.webp', suf + '.webp')), quality=78, method=6)
for f in os.listdir(F): shutil.copy(os.path.join(F, f), os.path.join(O, 'assets', 'fonts', f))
shutil.copy(os.path.join(D, 'estilo.css'), os.path.join(O, 'assets', 'estilo.css'))
shutil.copy(os.path.join(D, 'site.js'), os.path.join(O, 'assets', 'site.js'))
shutil.copy(os.path.join(D, 'ceu.js'), os.path.join(O, 'assets', 'ceu.js'))
if os.path.exists(os.path.join(R, 'og.jpg')): shutil.copy(os.path.join(R, 'og.jpg'), os.path.join(O, 'og.jpg'))
open(os.path.join(O, '.nojekyll'), 'w').close()

def gera(pagina, modelo, destino, caminho, raiz, nome_menu=None):
    seo = {'titulo': p[pagina]['seo_titulo'], 'descricao': p[pagina]['seo_descricao']} if pagina in p else {'titulo': 'Página não encontrada | ' + c['nome_completo'], 'descricao': c['slogan']}
    grafo = [clinica_ld]
    if nome_menu: grafo.append({'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Início', 'item': c['url']},
        {'@type': 'ListItem', 'position': 2, 'name': nome_menu, 'item': c['url'] + caminho}]})
    html = env.get_template(modelo).render(c=c, p=p, esp=esp, equipe=equipe, medico_de=medico_de, diretor=diretor, por_slug=por_slug,
        pagina=pagina, caminho=caminho, raiz=raiz, menu=MENU, seo=seo, versao=versao,
        schema=json.dumps({'@context': 'https://schema.org', '@graph': grafo}, ensure_ascii=False).replace('</', '<\\/'))
    alvo = os.path.join(O, destino); os.makedirs(os.path.dirname(alvo), exist_ok=True)
    open(alvo, 'w', encoding='utf-8').write(html)
    return alvo

gera('inicio', 'inicio.html', 'index.html', '', './')
for slug, nome in MENU[1:]: gera(slug, slug + '.html', slug + '/index.html', slug + '/', '../', nome)
gera('404', '404.html', '404.html', '404.html', urlparse(c['url']).path)  # caminho absoluto: o 404 aparece em qualquer endereço

open(os.path.join(O, 'robots.txt'), 'w').write('User-agent: *\nAllow: /\nSitemap: ' + c['url'] + 'sitemap.xml\n')
urls = ''.join('  <url><loc>' + c['url'] + (s + '/' if s else '') + '</loc></url>\n' for s, _ in MENU)
open(os.path.join(O, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n')

tot = sum(os.path.getsize(os.path.join(a, f)) for a, _, fs in os.walk(O) for f in fs)
print('site/ gerado:', len(MENU), 'páginas + 404,', tot // 1024, 'KB no total, versão', versao)
