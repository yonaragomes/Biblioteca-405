/* ============================================================
   BIBLIOTECA 405 — script.js
   Lógica: lista de livros, filtros, busca, favoritos, modal
   ============================================================ */

/* ----------- 1) LISTA DE LIVROS -----------
   Para adicionar/editar livros: mexa nesse array.
   Categorias válidas (devem casar com o CSS .caixote.<cat>):
     romance | ficcao | tecnologia | educacao | brasileira
*/
const LIVROS = [
  { id: 1, titulo: "Dom Casmurro",            autor: "Machado de Assis",   categoria: "brasileira", desc: "Ciúme, dúvida e Capitu — o clássico que ninguém esquece." },
  { id: 2, titulo: "Cem Anos de Solidão",     autor: "Gabriel García Márquez", categoria: "ficcao", desc: "A saga mágica da família Buendía em Macondo." },
  { id: 3, titulo: "Orgulho e Preconceito",   autor: "Jane Austen",        categoria: "romance",    desc: "Elizabeth e Darcy: bate-boca virou amor mais famoso da literatura." },
  { id: 4, titulo: "Clean Code",              autor: "Robert C. Martin",   categoria: "tecnologia", desc: "Como escrever código que outro humano vai conseguir ler." },
  { id: 5, titulo: "Pedagogia do Oprimido",   autor: "Paulo Freire",       categoria: "educacao",   desc: "Educação como prática da liberdade. Leitura obrigatória." },
  { id: 6, titulo: "Grande Sertão: Veredas",  autor: "Guimarães Rosa",     categoria: "brasileira", desc: "Riobaldo, Diadorim e o sertão que vira poesia." },
  { id: 7, titulo: "1984",                    autor: "George Orwell",      categoria: "ficcao",     desc: "Big Brother está te observando. Sempre atual." },
  { id: 8, titulo: "A Culpa é das Estrelas",  autor: "John Green",         categoria: "romance",    desc: "Hazel e Gus mostram que amor cabe em pouco tempo." },
  { id: 9, titulo: "O Mítico Homem-Mês",      autor: "Frederick P. Brooks",categoria: "tecnologia", desc: "Por que adicionar gente em projeto atrasado atrasa mais ainda." },
  { id: 10, titulo: "Como Aprendemos",        autor: "Benedict Carey",     categoria: "educacao",   desc: "A ciência por trás de estudar de verdade." },
  { id: 11, titulo: "Capitães da Areia",      autor: "Jorge Amado",        categoria: "brasileira", desc: "Os meninos de rua de Salvador e suas aventuras." },
  { id: 12, titulo: "O Senhor dos Anéis",     autor: "J.R.R. Tolkien",     categoria: "ficcao",     desc: "Um anel pra dominar todos eles. Você sabe o resto." },
];

/* ----------- 2) ESTADO ----------- */
let categoriaAtual = "todos";
let termoBusca = "";
let favoritos = JSON.parse(localStorage.getItem("bib405_favoritos") || "[]");

/* ----------- 3) UTILITÁRIOS ----------- */
const NOMES_CAT = {
  romance: "Romance",
  ficcao: "Ficção",
  tecnologia: "Tecnologia",
  educacao: "Educação",
  brasileira: "Lit. Brasileira",
};

function salvarFavoritos() {
  localStorage.setItem("bib405_favoritos", JSON.stringify(favoritos));
}

function ehFavorito(id) {
  return favoritos.includes(id);
}

/* ----------- 4) RENDERIZAÇÃO ----------- */
function criarCaixote(livro) {
  const fav = ehFavorito(livro.id);
  return `
    <article class="caixote ${livro.categoria}" data-id="${livro.id}">
      <div class="marca">${livro.titulo}</div>
      <div class="autor">— ${livro.autor} —</div>
      <div style="text-align:center"><span class="selo">${NOMES_CAT[livro.categoria]}</span></div>
      <p class="desc-curta">${livro.desc}</p>
      <div class="acoes">
        <button class="btn detalhes" data-acao="detalhes">Ver detalhes</button>
        <button class="btn fav ${fav ? "ativo" : ""}" data-acao="fav" title="Favoritar">${fav ? "★" : "☆"}</button>
      </div>
    </article>
  `;
}

function renderizarEstante() {
  const grade = document.getElementById("grade-livros");
  const filtrados = LIVROS.filter(l => {
    const okCat = categoriaAtual === "todos" || l.categoria === categoriaAtual;
    const okBusca = l.titulo.toLowerCase().includes(termoBusca.toLowerCase());
    return okCat && okBusca;
  });

  if (filtrados.length === 0) {
    grade.innerHTML = `<p style="color:var(--bege); font-family:'Special Elite'; grid-column:1/-1; text-align:center; padding:30px;">Nenhum livro nessa pilha. Tenta outra categoria!</p>`;
    return;
  }
  grade.innerHTML = filtrados.map(criarCaixote).join("");
}

function renderizarFavoritos() {
  const grade = document.getElementById("grade-favoritos");
  const lista = LIVROS.filter(l => favoritos.includes(l.id));
  if (lista.length === 0) {
    grade.innerHTML = `<p class="vazio">Sua mesa tá vazia. Bora favoritar uns livros!</p>`;
  } else {
    grade.innerHTML = lista.map(criarCaixote).join("");
  }
  document.getElementById("contador-fav").textContent = favoritos.length;
}

/* ----------- 5) MODAL DE DETALHES ----------- */
function abrirModal(livro) {
  const corpo = document.getElementById("modal-corpo");
  corpo.innerHTML = `
    <span class="tag">${NOMES_CAT[livro.categoria]}</span>
    <h4>${livro.titulo}</h4>
    <p class="meta">por ${livro.autor}</p>
    <p>${livro.desc}</p>
    <p style="margin-top:18px; font-size:.9rem; opacity:.7;">★ Disponível pra leitura na mesa do fundo.</p>
  `;
  document.getElementById("modal").classList.remove("escondido");
}
function fecharModal() {
  document.getElementById("modal").classList.add("escondido");
}

/* ----------- 6) EVENTOS ----------- */
// Filtros
document.getElementById("filtros").addEventListener("click", (e) => {
  const btn = e.target.closest(".filtro");
  if (!btn) return;
  document.querySelectorAll(".filtro").forEach(b => b.classList.remove("ativo"));
  btn.classList.add("ativo");
  categoriaAtual = btn.dataset.cat;
  renderizarEstante();
});

// Busca
document.getElementById("busca").addEventListener("input", (e) => {
  termoBusca = e.target.value;
  renderizarEstante();
});

// Cliques nos caixotes (delegação de evento)
document.body.addEventListener("click", (e) => {
  const caixote = e.target.closest(".caixote");
  if (!caixote) return;
  const id = Number(caixote.dataset.id);
  const livro = LIVROS.find(l => l.id === id);
  const acao = e.target.dataset.acao;

  if (acao === "fav") {
    if (ehFavorito(id)) {
      favoritos = favoritos.filter(x => x !== id);
    } else {
      favoritos.push(id);
    }
    salvarFavoritos();
    renderizarEstante();
    renderizarFavoritos();
  } else if (acao === "detalhes" || !acao) {
    abrirModal(livro);
  }
});

// Modal
document.getElementById("fechar-modal").addEventListener("click", fecharModal);
document.getElementById("modal").addEventListener("click", (e) => {
  if (e.target.id === "modal") fecharModal();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharModal(); });

/* ----------- 7) INICIALIZAÇÃO ----------- */
renderizarEstante();
renderizarFavoritos();

/* ============================================================
   ONDE MEXER:

   • Adicionar/editar livros  → array LIVROS no topo deste arquivo.
       Campos: id, titulo, autor, categoria, desc.

   • Mudar nomes das categorias → objeto NOMES_CAT (script.js)
       e os botões dentro de #filtros (index.html).
       Para criar uma categoria nova, também adicione uma cor
       em style.css na seção "CAIXOTE / CARD DE LIVRO":
         .caixote.minhanovacat { background-color: #xxxxxx; }

   • Mudar cores principais  → :root no topo do style.css
       (--vermelho, --amarelo, --azul, --verde, --bege, --preto).

   • Trocar textos da home / cardápio / rodapé → index.html.

   • Trocar fontes → tag <link> no <head> do index.html
       e propriedades font-family no style.css.
   ============================================================ */
