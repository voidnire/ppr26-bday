// =====================================================
//  LISTA DE PRESENTES
//  Veio da sua página do Notion. Os links estão certinhos;
//  título/preço/foto vazios é só preencher quando quiser:
//    title: "Nome do produto"
//    price: "R$ 59,90"          (ou null)
//    img:   "https://..." ou "img/produto.jpg"   (ou null)
//  O "id" NÃO pode mudar depois que a festa abrir (é a chave no banco).
//  cat: "pompompurin" | "livros" | "arte" | "geral"
// =====================================================
const AMZ = (asin) => `https://www.amazon.com.br/dp/${asin}`;

window.GIFTS = [
  // ---------- Geral ----------
  { id: "g01", cat: "geral", store: "Amazon", url: AMZ("B0G27W9XKV"), title: "Monster High Self Scare Secrets Cleo de Nile", price: null, img: null },
  { id: "g02", cat: "geral", store: "Amazon", url: AMZ("3905219093"), title: "Tarot Thoth — Aleister Crowley", price: null, img: null },
  { id: "g03", cat: "geral", store: "Mercado Livre", url: "https://www.mercadolivre.com.br/t-cartas-de-tarot-ql-x-aleister-crowley-thoth-tarot-/up/MLBU5950210425", title: "Cartas de Tarot Thoth (Aleister Crowley)", price: null, img: null },
  { id: "g04", cat: "geral", store: "Amazon", url: AMZ("B0GKB8DWDT"), title: "LEGO 30726 Super Heroes - Batman: Bruce Wayne e Batsuit", price: null, img: null },
  { id: "g05", cat: "geral", store: "Amazon", url: AMZ("B0G1P1T2BW"), title: "Pelúcia Five Nights at Freddy's — Halloween (Jazwares)", price: null, img: null },
  { id: "g06", cat: "geral", store: "Mercado Livre", url: "https://www.mercadolivre.com.br/vera-sibilla-italiana-sibilla-cigana-rosa/up/MLBU5760032333", title: "Vera Sibilla Italiana (Sibilla Cigana, rosa)", price: null, img: null },

  // ---------- Pompompurin ----------
  { id: "p01", cat: "pompompurin", store: "Mercado Livre", url: "https://www.mercadolivre.com.br/pelucia-yugioh-hello-kitty-exodia-sanrio-mc-donalds-geek/up/MLBU1462799254", title: "Pelúcia Exodia (Sanrio × Yu-Gi-Oh!, McDonald's)", price: null, img: null },
  { id: "p02", cat: "pompompurin", store: "Amazon", url: AMZ("B0GVW6FMZ4"), title: "Sonix x Sanrio Blind Box Peekers - Pompompurin", price: null, img: null },
  { id: "p03", cat: "pompompurin", store: "Amazon", url: AMZ("B0FLL33G9J"), title: "Jazwares Pelúcia Pompompurin", price: null, img: null },
  { id: "p04", cat: "pompompurin", store: "Amazon", url: AMZ("B0CN9RYCXB"), title: "Jazwares Hello Kitty and Friends Series 2, Pompompurin 8-inch Punks Plush - Amazon Exclusive", price: null, img: null },
  { id: "p05", cat: "pompompurin", store: "Amazon", url: AMZ("B0HHJZW8G4"), title: "Jandaia - Caderno Argolado Cartonado Tamanho College Pompompurin 80 folhas", price: null, img: null },
  { id: "p07", cat: "pompompurin", store: "Amazon", url: AMZ("B0FL5MVD5B"), title: "Squishmallows HugMees Hello Kitty Pompompurin", price: null, img: null },

  // ---------- Livros ----------
  { id: "l01", cat: "livros", store: "Amazon", url: AMZ("6555983485"), title: "", price: null, img: null },
  { id: "l02", cat: "livros", store: "Amazon", url: AMZ("6555986530"), title: "", price: null, img: null },
  { id: "l03", cat: "livros", store: "Amazon", url: AMZ("655736295X"), title: "", price: null, img: null },
  { id: "l04", cat: "livros", store: "Amazon", url: AMZ("6556925411"), title: "", price: null, img: null },
  { id: "l05", cat: "livros", store: "Amazon", url: AMZ("6588280424"), title: "", price: null, img: null },
  { id: "l06", cat: "livros", store: "Amazon", url: AMZ("8550819840"), title: "", price: null, img: null },
  { id: "l07", cat: "livros", store: "Amazon", url: AMZ("8556513190"), title: "Mapas Estranhos — Uketsu", price: null, img: null },
  { id: "l08", cat: "livros", store: "Amazon", url: AMZ("8576573008"), title: "Neuromancer — William Gibson", price: null, img: null },
  { id: "l09", cat: "livros", store: "Amazon", url: AMZ("8531523796"), title: "Tarô Cabalístico Prático", price: null, img: null },
  { id: "l10", cat: "livros", store: "Amazon", url: AMZ("6586915074"), title: "Liber ABA — Aleister Crowley", price: null, img: null },
  { id: "l11", cat: "livros", store: "Amazon", url: AMZ("1836200072"), title: "", price: null, img: null },
  { id: "l12", cat: "livros", store: "Amazon", url: AMZ("8573076100"), title: "", price: null, img: null },
  { id: "l13", cat: "livros", store: "Amazon", url: AMZ("6598237939"), title: "", price: null, img: null },
  { id: "l14", cat: "livros", store: "Amazon", url: AMZ("8550819670"), title: "", price: null, img: null },
  { id: "l15", cat: "livros", store: "Amazon", url: AMZ("1398830135"), title: "", price: null, img: null },
  { id: "l16", cat: "livros", store: "Amazon", url: AMZ("6559791351"), title: "Testo Junkie — Paul B. Preciado", price: null, img: null },
  { id: "l17", cat: "livros", store: "Amazon", url: AMZ("6559791416"), title: "Dysphoria Mundi — Paul B. Preciado", price: null, img: null },
  { id: "l18", cat: "livros", store: "Amazon", url: AMZ("6559790754"), title: "Manifesto Contrassexual — Paul B. Preciado", price: null, img: null },
  { id: "l19", cat: "livros", store: "Amazon", url: AMZ("1799507548"), title: "", price: null, img: null },
  { id: "l20", cat: "livros", store: "Amazon", url: AMZ("1799507513"), title: "", price: null, img: null },

  // ---------- Arte ----------
  { id: "a01", cat: "arte", store: "Amazon", url: AMZ("B0GT1QMVG4"), title: "Caderno Sketchbook para desenho profissional", price: null, img: null },
  { id: "a02", cat: "arte", store: "Amazon", url: AMZ("B078Z2K9LD"), title: "Caneta Técnica Uni-Ball 13-6100 (pacote)", price: null, img: null },
  { id: "a03", cat: "arte", store: "Amazon", url: AMZ("B0CGXBZVLL"), title: "Canson — caderno de esboços", price: null, img: null },
  { id: "a04", cat: "arte", store: "Amazon", url: AMZ("B096T3BH4X"), title: "Marcador artístico Marker Evoke", price: null, img: null },
  { id: "a05", cat: "arte", store: "Amazon", url: AMZ("B0D3TP2Z7D"), title: "Grabie — marcadores / canetas acrílicas", price: null, img: null }
];
