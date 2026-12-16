# Cadastro de publicações
Edite publicacoes.json. O arquivo começa vazio para não inventar referências. Exemplo de estrutura (substitua todos os dados pelos dados reais):
```json
[{"titulo":"Título real", "autores":"Autores na ordem publicada", "ano":2026, "categoria":"Artigo em periódico", "veiculo":"Nome do periódico", "resumo":"Resumo", "palavrasChave":["termo"], "url":"", "pdf":"", "doi":"", "citacao":"Referência completa"}]
```
Use categorias consistentes. PDF pode ser um caminho relativo à pasta publicacoes ou URL pública autorizada. Para testar localmente, execute `python -m http.server 8000` na raiz e abra http://localhost:8000. Não abra por file://.
