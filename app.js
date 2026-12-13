"use strict";
/* Gatex — passatempos lilás, sem servidor: tudo roda e salva no aparelho. */

/* ================= utilidades ================= */
const rand = (n) => Math.floor(Math.random() * n);
const choice = (arr) => arr[rand(arr.length)];
const lastChoice = {};
function choiceFresh(key, arr) {
  if (arr.length < 2) return arr[0];
  let item = choice(arr), guard = 0;
  while (item === lastChoice[key] && guard++ < 12) item = choice(arr);
  lastChoice[key] = item;
  return item;
}
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const stripAccents = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
const fmtTime = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const LEVELS = ["mfacil", "facil", "medio", "dificil", "expert"];
const LEVEL_LABEL = { mfacil: "Muito Fácil", facil: "Fácil", medio: "Médio", dificil: "Difícil", expert: "Expert" };

/* ================= bancos de palavras ================= */
/* [resposta sem acento, dica] */
let CROSS_BANK = [
  ["GATO","Bichinho que mia e adora um colo"],["LUA","Brilha no céu à noite"],["SOL","Estrela que ilumina o dia"],
  ["MAR","Onde as ondas quebram na areia"],["FLOR","Parte colorida e perfumada da planta"],["LIVRO","Tem páginas e conta histórias"],
  ["ESTRELA","Pontinho brilhante no céu noturno"],["CORACAO","Bate no peito e guarda o amor"],["BOLO","Doce de aniversário com velinhas"],
  ["CAFE","Bebida quentinha da manhã"],["CHUVA","Cai das nuvens e molha a rua"],["NUVEM","Flutua no céu, branquinha"],
  ["ARCOIRIS","Arco colorido depois da chuva"],["BORBOLETA","Inseto de asas coloridas"],["CHOCOLATE","Doce feito de cacau"],
  ["MORANGO","Frutinha vermelha com sementinhas"],["BANANA","Fruta amarela que o macaco adora"],["MACA","Fruta da Branca de Neve"],
  ["UVA","Frutinha do cacho, vira suco e vinho"],["PERA","Fruta verde em formato de gota"],["LIMAO","Fruta azedinha, ótima na limonada"],
  ["PRAIA","Areia, sol e mar"],["RIO","Água doce que corre até o mar"],["MONTANHA","Elevação bem alta da terra"],
  ["FLORESTA","Muitas árvores juntas"],["JARDIM","Lugar de flores e plantinhas"],["CASTELO","Casa de reis, rainhas e princesas"],
  ["COROA","Vai na cabeça da realeza"],["MAGIA","Poder de varinhas e feitiços"],["FADA","Serzinho mágico com asas"],
  ["DRAGAO","Criatura que cospe fogo"],["SEREIA","Metade mulher, metade peixe"],["TESOURO","Ouro escondido dos piratas"],
  ["PIRATA","Navega pelos mares atrás de ouro"],["NAVIO","Embarcação grande do oceano"],["TREM","Anda nos trilhos fazendo piuí"],
  ["AVIAO","Voa levando passageiros"],["BICICLETA","Tem duas rodas e pedais"],["ESCOLA","Lugar de aprender e fazer amigos"],
  ["LAPIS","Escreve e pode ser apagado"],["CADERNO","Onde anotamos as lições"],["TESOURA","Corta papel e tecido"],
  ["MUSICA","Combinação de sons e melodias"],["DANCA","Mexer o corpo no ritmo"],["FESTA","Comemoração com bolo e balões"],
  ["BALAO","Enche de ar e flutua na festa"],["PRESENTE","Caixinha de surpresa no aniversário"],["ABRACO","Aperto carinhoso entre pessoas"],
  ["BEIJO","Carinho com os lábios"],["SONHO","O que vemos dormindo (ou desejamos)"],["NOITE","Quando o céu escurece"],
  ["AMANHECER","Quando o sol nasce"],["CREPUSCULO","Céu colorido no fim da tarde"],["INVERNO","Estação do frio e do chocolate quente"],
  ["VERAO","Estação do calor e da praia"],["OUTONO","Estação das folhas caindo"],["PRIMAVERA","Estação das flores"],
  ["NEVE","Branquinha e gelada, cai no inverno"],["GELO","Água congelada"],["FOGO","Chama que aquece e ilumina"],
  ["VENTO","Ar que sopra e balança as árvores"],["TERRA","Planeta onde moramos"],["CEU","Onde ficam as nuvens e as estrelas"],
  ["PLANETA","A Terra é um deles"],["COMETA","Risca o céu com sua cauda brilhante"],["GALAXIA","Conjunto enorme de estrelas"],
  ["CACHORRO","Melhor amigo de quatro patas"],["PASSARO","Animal de penas que voa"],["PEIXE","Nada e respira debaixo d'água"],
  ["COELHO","Orelhudo que adora cenoura"],["CAVALO","Animal que galopa e relincha"],["LEAO","Rei da selva, de juba grande"],
  ["TIGRE","Felino listrado de laranja e preto"],["PANDA","Ursinho preto e branco que come bambu"],["CORUJA","Ave noturna de olhos grandes"],
  ["ABACAXI","Fruta com coroa de folhas"],["MELANCIA","Fruta grande, verde por fora e vermelha por dentro"],
  ["PIZZA","Redonda, com queijo derretido"],["SORVETE","Gelado e cremoso, em casquinha"],["PIPOCA","Milho estourado do cinema"],
  ["BRIGADEIRO","Docinho brasileiro de chocolate"],["PUDIM","Sobremesa com calda de caramelo"],["QUEIJO","Companheiro do pão de manhã"],
  ["JANELA","Por onde entra luz e vento em casa"],["PORTA","Abre e fecha para entrar"],["ESPELHO","Mostra nosso reflexo"],
  ["RELOGIO","Marca as horas"],["CHAVE","Abre a fechadura"],["GUARDACHUVA","Protege da chuva"],
  ["VIOLAO","Instrumento de cordas brasileiro"],["PIANO","Teclas brancas e pretas"],["FLAUTA","Instrumento de sopro fininho"],
  ["BIBLIOTECA","Casa cheia de livros"],["CINEMA","Tela gigante e pipoca"],["TEATRO","Palco, cortina e aplausos"],
  ["POESIA","Versos que rimam e emocionam"],["ROMANCE","História de amor (ou livro grosso)"],
  ["AMIZADE","Laço de carinho entre amigos"],["FAMILIA","Quem mora no nosso coração"],
  ["SAUDADE","Sentimento de quem sente falta"],["ALEGRIA","Vontade de sorrir e pular"],
  ["CALMA","Tranquilidade, sem pressa"],["CORAGEM","Força para enfrentar o medo"],
  ["SEGREDO","Aquilo que a gente guarda quietinho"],["MISTERIO","Enigma esperando solução"],
  ["AVENTURA","Viagem cheia de surpresas"],["VIAGEM","Sair para conhecer lugares"],
  ["MAPA","Desenho que mostra caminhos"],["BUSSOLA","Aponta sempre para o norte"],
  ["FAROL","Luz que guia os navios"],["PONTE","Liga um lado ao outro do rio"],
  ["CIDADE","Lugar de prédios e ruas"],["VILA","Povoado pequenininho"],
  ["FAZENDA","Terra com plantação e animais"],["HORTA","Cantinho das verduras"],
  ["VIOLETA","Florzinha roxa e delicada"],["GIRASSOL","Flor que segue o sol"],
  ["MARGARIDA","Flor de pétalas brancas"],["ORQUIDEA","Flor elegante e exótica"],
  ["BEIJAFLOR","Passarinho que beija flores"],["JOANINHA","Inseto vermelho de bolinhas"],
  ["VAGALUME","Inseto que acende à noite"],["GRILO","Inseto que canta no mato"],
  ["BALEIA","Gigante gentil do oceano"],["GOLFINHO","Mamífero marinho brincalhão"],
  ["POLVO","Tem oito braços no mar"],["CARANGUEJO","Anda de lado na praia"],
  ["PINGUIM","Ave que não voa e adora gelo"],["FLAMINGO","Ave rosa de pernas longas"],
  ["COZINHA","Lugar de preparar comidas"],["QUARTO","Onde dormimos e sonhamos"],
  ["SALA","Onde a família se reúne"],["VARANDA","Cantinho para ver a rua"],
  ["TAPETE","Cobre o chão e esquenta os pés"],["ABAJUR","Luminária do criado-mudo"],
  ["CANETA","Escreve com tinta"],["BORRACHA","Apaga o que o lápis fez"],
  ["MOCHILA","Carrega os livros nas costas"],["GUARDA","Quem protege e vigia"],
  ["CARTA","Mensagem escrita em papel"],["DIARIO","Caderno dos segredos do dia"],
  ["FOTO","Imagem guardada de um momento"],["MEMORIA","Onde guardamos lembranças"],
  ["FUTURO","O que ainda vai acontecer"],["PASSADO","O que já ficou para trás"],

  ["MEDICO","Profissional que cuida da saúde"],["BOMBEIRO","Apaga incêndios e salva vidas"],
  ["POLICIAL","Guarda a segurança das ruas"],["COZINHEIRO","Prepara pratos deliciosos"],
  ["CANTOR","Artista da voz e da música"],["PINTOR","Artista das telas e cores"],
  ["ESCRITOR","Autor de livros e histórias"],["JORNALISTA","Profissional das notícias"],
  ["ENGENHEIRO","Projeta pontes e construções"],["ARQUITETO","Desenha casas e prédios"],
  ["DENTISTA","Cuida dos dentes"],["SAMBA","Ritmo brasileiro do carnaval"],
  ["CARNAVAL","Festa brasileira da folia"],["FEIJOADA","Prato brasileiro de feijão preto"],
  ["CAPOEIRA","Luta e dança afro-brasileira"],["FORRO","Ritmo nordestino da sanfona"],
  ["AMAZONIA","Maior floresta tropical do mundo"],["PANTANAL","Maior planície alagável do mundo"],
  ["CERRADO","Savana brasileira"],["CAATINGA","Vegetação seca do Nordeste"],
  ["FUTEBOL","Esporte mais popular do Brasil"],["CABECA","Parte do corpo dos pensamentos"],
  ["OMBRO","Articulação do braço"],["JOELHO","Articulação da perna"],
  ["COTOVELO","Articulação do meio do braço"],["CEREBRO","Órgão dos pensamentos"],
  ["PULMAO","Órgão da respiração"],["ESTOMAGO","Órgão da digestão"],
  ["ESQUELETO","Conjunto de ossos do corpo"],["MUSCULO","Tecido que move o corpo"],
  ["SANGUE","Líquido vermelho que corre nas veias"],["BICICLETA","Duas rodas e pedais"],
  ["ONIBUS","Transporte coletivo das cidades"],["CAMINHAO","Veículo grande de carga"],
  ["HELICOPTERO","Aeronave de hélices no topo"],["SUBMARINO","Embarcação que navega sob o mar"],
  ["FOGUETE","Veículo que vai ao espaço"],["CANOA","Pequena embarcação a remo"],
  ["JANGADA","Embarcação típica do Nordeste"],["BONDE","Transporte sobre trilhos nas ruas"],
  ["QUADRILHA","Dança da festa junina"],["PAMONHA","Doce de milho da festa junina"],
  ["CANJICA","Doce de milho branco com leite"],["FOGUEIRA","Fogo aceso da festa junina"],
  ["PESCARIA","Brincadeira de pescar peixinhos"],["AMENDOIM","Grão torrado da festa junina"],
  /* famosos, como nas revistas */
  ["ANITTA","Cantora de 'Envolver' e 'Show das Poderosas'"],["IVETE","Cantora baiana, rainha do axé (___ Sangalo)"],
  ["XUXA","Rainha dos Baixinhos"],["PELE","Rei do futebol, camisa 10 do Brasil"],
  ["NEYMAR","Craque brasileiro camisa 10"],["GISELE","Supermodelo brasileira (___ Bündchen)"],
  ["SHAKIRA","Cantora colombiana de 'Hips Don't Lie'"],["MADONNA","Rainha do pop"],
  ["BEYONCE","Cantora de 'Single Ladies' e 'Halo'"],["RIHANNA","Cantora de Barbados, de 'Umbrella'"],
  ["ADELE","Cantora britânica de 'Hello'"],["ARIANA","Cantora de 'Thank U, Next' (___ Grande)"],
  ["TAYLOR","Cantora de 'Shake It Off' (___ Swift)"],["SELENA","Cantora e atriz (___ Gomez)"],
  ["MILEY","Cantora de 'Flowers' (___ Cyrus)"],["LUDMILLA","Cantora de 'Cheguei' e 'Socadona'"],
  ["IZA","Cantora de 'Pesadão'"],["PABLLO","Cantora de 'K.O.' (___ Vittar)"],
  ["GLORIA","Cantora de 'Vermelho' (___ Groove)"],["MARILIA","Rainha da sofrência (___ Mendonça)"],
  ["CHICO","Cantor e compositor (___ Buarque)"],["CAETANO","Cantor baiano (___ Veloso)"],
  ["GIL","Cantor e ex-ministro da Cultura (___berto Gil)"],["ELIS","Cantora de 'Como Nossos Pais' (___ Regina)"],
  ["RITA","Rainha do rock brasileiro (___ Lee)"],["RAUL","Maluco beleza do rock (___ Seixas)"],
  ["TIM","Cantor de 'Azul da Cor do Mar' (___ Maia)"],["JORGE","Cantor de 'País Tropical' (___ Ben Jor)"],
  ["ZECA","Sambista de Xerém (___ Pagodinho)"],["ALCIONE","A Marrom do samba"],
  ["MACHADO","Escritor de 'Dom Casmurro' (___ de Assis)"],["CLARICE","Escritora de 'A Hora da Estrela' (___ Lispector)"],
  ["CECILIA","Poetisa de 'Romanceiro da Inconfidência' (___ Meireles)"],["DRUMMOND","Poeta de 'No Meio do Caminho' (Carlos ___)"],
  ["VINICIUS","Poeta de 'Garota de Ipanema' (___ de Moraes)"],["MONTEIRO","Autor do Sítio do Picapau Amarelo (___ Lobato)"],
  ["TARSILA","Pintora do 'Abaporu' (___ do Amaral)"],["PORTINARI","Pintor de 'Os Retirantes' (Candido ___)"],
  ["OSCAR","Arquiteto de Brasília (___ Niemeyer)"],["SANTOS","Inventor do avião 14-Bis (___ Dumont)"],
  ["SENNA","Piloto tricampeão de F1 (Ayrton ___)"],["MARTA","Rainha do futebol feminino"],
  ["REBECA","Ginasta medalhista olímpica (___ Andrade)"],["RAYSSA","Fadinha do skate"],
  ["ALOK","DJ brasileiro de música eletrônica"],["FERNANDA","Atriz de 'Central do Brasil' (___ Montenegro)"],
  ["WAGNER","Ator de 'Tropa de Elite' (___ Moura)"],["LAZARO","Ator e apresentador (___ Ramos)"],
  ["TAIS","Atriz de 'Xica da Silva' (___ Araújo)"],["CHAPLIN","Gênio do cinema mudo (Charlie ___)"],
  ["FRIDA","Pintora mexicana de sobrancelhas marcantes (___ Kahlo)"],["PICASSO","Pintor espanhol do cubismo"],
  ["VAN","Pintor de 'A Noite Estrelada' (___ Gogh)"],["EINSTEIN","Físico da teoria da relatividade"],
  ["CURIE","Cientista pioneira da radioatividade (Marie ___)"],["SHAKESPEARE","Autor de 'Romeu e Julieta'"],
  ["CERVANTES","Autor de 'Dom Quixote'"],["DANTE","Poeta de 'A Divina Comédia'"],
  /* palavras de dicionário, estilo revista */
  ["AURORA","Claridade que anuncia o amanhecer"],["BRISA","Vento suave e agradável"],
  ["ABISMO","Profundidade imensa, precipício"],["ALVORADA","Primeiros clarões da manhã"],
  ["CREPUSCULO","Luz do fim da tarde (já conhecido das revistas)"],["ECLIPSE","Quando um astro esconde o outro"],
  ["HORIZONTE","Linha onde céu e terra se encontram"],["SERENO","Umidade da noite; também, tranquilo"],
  ["ORVALHO","Gotinhas de água nas folhas ao amanhecer"],["NEBLINA","Névoa baixa que esconde a paisagem"],
  ["TEMPESTADE","Chuva forte com ventos e trovões"],["TROVAO","Estrondo que acompanha o raio"],
  ["RELAMPAGO","Clarão do raio no céu"],["ARCO","Curva; também arma de flechas"],
  ["FLECHA","Projétil lançado pelo arco"],["ESCUDO","Defesa que protege o guerreiro"],
  ["ESPADA","Arma branca de lâmina longa"],["LANCA","Arma de haste comprida e ponta afiada"],
  ["ELMO","Capacete de cavaleiro"],["ARMADURA","Traje de metal do cavaleiro medieval"],
  ["MURALHA","Parede fortificada de um castelo"],["TORRE","Construção alta e estreita"],
  ["CALABOUCO","Prisão subterrânea de castelo"],["FOSSO","Vala profunda ao redor da fortaleza"],
  ["LABIRINTO","Caminhos embaralhados sem saída fácil"],["ENIGMA","Mistério difícil de decifrar"],
  ["CHARADA","Pergunta enigmática para adivinhar"],["DITADO","Frase popular de sabedoria"],
  ["PROVERBIO","Ditado antigo, cheio de ensinamento"],["FABULA","História curta com moral, com animais"],
  ["LENDA","História tradicional, meio verdade meio fantasia"],["MITO","Narrativa sagrada dos deuses antigos"],
  ["EPOPEIA","Poema heroico de grandes feitos"],["SONETO","Poema de catorze versos"],
  ["CRONICA","Texto curto sobre o cotidiano"],["ENSAIO","Texto de reflexão sobre um tema"],
  ["DIALETO","Variedade regional de uma língua"],["SINONIMO","Palavra de significado parecido"],
  ["ANTONIMO","Palavra de significado contrário"],["METAFORA","Comparação poética sem usar 'como'"],
  ["IRONIA","Dizer o contrário do que se pensa, com humor"],["ELOGIO","Palavra de admiração e louvor"],
  ["OFENSA","Palavra ou ato que fere"],["PERDAO","Desculpa concedida a quem errou"],
  ["GRATIDAO","Reconhecimento por um bem recebido"],["HUMILDADE","Virtude de quem não se julga superior"],
  ["VAIDADE","Orgulho exagerado da própria imagem"],["INVEJA","Desejo do que é do outro"],
  ["GANANCIA","Desejo excessivo de riqueza"],["PREGUICA","Falta de vontade de trabalhar"],
  ["GULA","Excesso no comer e beber"],["LUXURIA","Desejo carnal descontrolado"],
  ["SOBERBA","Orgulho excessivo, arrogância"],["IRA","Raiva intensa e violenta"],
  ["VIRTUDE","Qualidade moral admirável"],["PECADO","Falta contra a lei divina"],
  ["DESTINO","Aquilo que está escrito para acontecer"],["ACASO","Acontecimento sem causa aparente"],
  ["SORTE","Boa fortuna, ventura"],["AZAR","Má sorte, infortúnio"],
  ["MILAGRE","Fato extraordinário, obra divina"],["PROFECIA","Previsão do futuro"],
  ["ORACULO","Resposta dos deuses; quem prevê"],["RITUAL","Cerimônia com gestos repetidos"],
  ["ALTAR","Mesa sagrada das oferendas"],["TEMPLO","Casa de culto e oração"],
  ["CATEDRAL","Igreja principal de uma diocese"],["CAPELA","Pequena igreja"],
  ["SINAGOGA","Templo judaico"],["MESQUITA","Templo muçulmano"],
  ["PIRAMIDE","Tumba dos faraós do Egito"],["ESFINGE","Estátua de corpo de leão e cabeça humana"],
  ["FARAO","Rei do Egito antigo"],["MUMIA","Corpo preservado dos egípcios"],
  ["HIEROGLIFO","Escrita sagrada dos egípcios"],["PAPIRO","Papel feito de planta, no Egito antigo"],
  ["PERGAMINHO","Rolo antigo de escrita"],["MANUSCRITO","Texto escrito à mão"],
  ["BIBLIOTECA","Coleção de livros; lugar de leitura"],["ARQUIVO","Conjunto de documentos guardados"],
  ["MUSEU","Casa das obras de arte e relíquias"],["GALERIA","Sala de exposição de quadros"],
  ["ESCULTURA","Arte de esculpir pedra e madeira"],["PINTURA","Arte das cores sobre a tela"],
  ["DESENHO","Traços que formam uma imagem"],["GRAVURA","Imagem impressa a partir de uma matriz"],
  ["MOSAICO","Desenho feito de pedacinhos coloridos"],["VITRAL","Janela de vidros coloridos"],
  ["TAPECARIA","Tecido bordado que enfeita a parede"],["CERAMICA","Arte do barro cozido"],
  ["PORCELANA","Louça fina e delicada"],["CRISTAL","Vidro fino e transparente"],
  ["DIAMANTE","Pedra preciosa mais dura"],["RUBI","Pedra preciosa vermelha"],
  ["ESMERALDA","Pedra preciosa verde"],["SAFIRA","Pedra preciosa azul"],
  ["AMETISTA","Pedra roxa, queridinha do lilás"],["TOPAZIO","Pedra preciosa amarelada"],
  ["PEROLA","Joia que nasce dentro da ostra"],["CORAL","Estrutura marinha avermelhada"],
  ["AMBAR","Resina fossilizada dourada"],["MARFIM","Material branco das presas do elefante"],
  ["SEDA","Tecido fino feito pelo bicho-da-seda"],["VELUDO","Tecido macio e felpudo"],
  ["LINHO","Tecido de fibra vegetal"],["ALGODAO","Fibra branca e macia das roupas"],
  ["LA","Fibra quente da ovelha"],["COURO","Pele curtida de animal"],
  ["FERRO","Metal usado em grades e ferramentas"],["ACO","Liga de ferro bem resistente"],
  ["BRONZE","Liga de cobre e estanho"],["COBRE","Metal avermelhado dos fios elétricos"],
  ["PRATA","Metal precioso cinzento e brilhante"],["OURO","Metal precioso amarelo"],
  ["CHUMBO","Metal pesado e cinzento"],["ESTANHO","Metal macio das latas"],
  ["MERCURIO","Metal líquido dos termômetros antigos"],["ENXOFRE","Elemento amarelo de cheiro forte"],
  ["CARVAO","Combustível preto das minas"],["PETROLEO","Óleo negro, ouro líquido"],
  ["GASOLINA","Combustível dos carros"],["DIESEL","Combustível dos caminhões"],
  ["ELETRICIDADE","Energia que acende as lâmpadas"],["MAGNETISMO","Força que atrai o ferro"],
  ["GRAVIDADE","Força que nos mantém no chão"],["ATOMO","Partícula mínima da matéria"],
  ["MOLECULA","Conjunto de átomos"],["CELULA","Unidade básica dos seres vivos"],
  ["BACTERIA","Microrganismo de uma célula só"],["VIRUS","Agente infeccioso microscópico"],
  ["VACINA","Proteção contra doenças"],["REMEDIO","Substância que trata doenças"],
  ["CIRURGIA","Operação feita por médico"],["HOSPITAL","Casa de tratamento dos doentes"],
  ["FARMACIA","Loja de remédios"],["AMBULANCIA","Veículo de socorro médico"],
  ["TERMOMETRO","Mede a temperatura"],["ESTETOSCOPIO","Aparelho de ouvir o coração"],
  ["MICROSCOPIO","Amplia o mundo invisível"],["TELESCOPIO","Aproxima as estrelas"],
  ["LUNETA","Pequeno telescópio de mão"],["BINOCULO","Olhos duplos para ver de longe"],
  ["CAMERA","Aparelho de fotografar e filmar"],["LENTE","Vidro que amplia ou foca"],
  ["ESPELHO","Superfície que reflete a imagem"],["PRISMA","Sólido que decompõe a luz"],
  ["ESPECTRO","Arco de cores da luz decomposta"],["ARCOIRIS","Arco de cores depois da chuva"],
  ["SOMBRA","Área escura onde a luz não chega"],["REFLEXO","Imagem devolvida pelo espelho"],
  ["ECO","Repetição do som nas montanhas"],["SILENCIO","Ausência de sons"],
  ["RUIDO","Som desagradável e confuso"],["MELODIA","Sucessão agradável de notas"],
  ["HARMONIA","Combinação agradável de sons"],["RITMO","Pulsação regular da música"],
  ["COMPASSO","Divisão do tempo na música"],["PARTITURA","Música escrita em papel"],
  ["ORQUESTRA","Grande conjunto de músicos"],["CORAL","Grupo de cantores"],
  ["SOLISTA","Músico que toca sozinho"],["MAESTRO","Quem rege a orquestra"],
  ["VIOLINO","Instrumento de cordas e arco"],["VIOLONCELO","Violão grande tocado entre as pernas"],
  ["CONTRABAIXO","Maior instrumento de cordas da orquestra"],["HARPA","Instrumento de cordas dos anjos"],
  ["TROMPETE","Instrumento de sopro de metal"],["SAXOFONE","Instrumento de sopro do jazz"],
  ["CLARINETE","Instrumento de sopro de madeira"],["OBOE","Instrumento de sopro de palheta dupla"],
  ["FAGOTE","Instrumento grave de sopro"],["TAMBOR","Instrumento de percussão que se bate"],
  ["PANDEIRO","Percussão brasileira com platinelas"],["CUICA","Percussão que ronca no samba"],
  ["AGOGO","Sinos de metal do samba"],["BERIMBAU","Arco musical da capoeira"],
  ["CAPOEIRA","Luta e dança afro-brasileira"],["SAMBA","Ritmo brasileiro do carnaval"],
  ["FORRO","Ritmo nordestino da sanfona"],["FREVO","Ritmo pernambucano do guarda-chuva"],
  ["MARACATU","Cortejo afro-pernambucano"],["AXE","Ritmo baiano do carnaval"],
  ["PAGODE","Samba de roda descontraído"],["BOSSA","___ nova, ritmo de Tom Jobim"],
  ["CHORO","Gênero instrumental brasileiro, o chorinho"],["MODINHA","Canção brasileira antiga e sentimental"],
  ["SERENATA","Música cantada à janela da amada"],["CANTIGA","Canção popular tradicional"],
  ["ACALANTO","Canção para ninar criança"],["HINO","Canção solene de um país"],
  ["MARCHA","Música de desfile militar"],["VALSA","Dança de salão em três tempos"],
  ["TANGO","Dança argentina apaixonada"],["BOLERO","Dança e canção romântica"],
  ["FLAMENCO","Dança espanhola de palmas e saltos"],["BALLET","Dança clássica das sapatilhas de ponta"],
  ["SAPATEADO","Dança que bate os sapatos no chão"],["QUADRILHA","Dança típica da festa junina"],
  ["CARIMBO","Dança paraense das saias rodadas"],["LAMBADA","Dança brasileira dos anos 80"],
  ["FUNK","Ritmo das comunidades cariocas"],["RAP","Ritmo falado do hip-hop"],
  ["REGGAE","Ritmo jamaicano de Bob Marley"],["BLUES","Ritmo melancólico norte-americano"],
  ["JAZZ","Ritmo da improvisação"],["ROCK","Ritmo das guitarras elétricas"],
  ["POP","Música popular internacional"],["OPERA","Teatro cantado com orquestra"],
  ["MUSICAL","Espetáculo com música e dança"],["CIRCO","Espetáculo de palhaços e acrobatas"],
  ["PALHACO","Artista cômico do circo"],["ACROBATA","Artista de saltos e equilíbrio"],
  ["MALABARISTA","Artista que joga objetos no ar"],["ILUSIONISTA","Artista dos truques de mágica"],
  ["DOMADOR","Quem comanda as feras do circo"],["EQUILIBRISTA","Artista da corda bamba"],
  ["TRAPEZIO","Balanço aéreo do circo"],["PICADERO","Arena central do circo"],
  ["LONA","Tenda grande do circo"],["ARQUIBANCADA","Degraus para a plateia sentar"],
  ["PLATEIA","Público de um espetáculo"],["PALCO","Lugar da apresentação"],
  ["CORTINA","Pano que abre e fecha o palco"],["BASTIDORES","Parte escondida do teatro"],
  ["FIGURINO","Roupa dos personagens"],["CENARIO","Decoração do palco"],
  ["ROTEIRO","Texto-guia de filme ou peça"],["DIRETOR","Quem comanda a filmagem"],
  ["ATOR","Quem interpreta personagens"],["ATRIZ","Mulher que interpreta personagens"],
  ["DUBLADOR","Voz brasileira dos filmes estrangeiros"],["LEGENDAS","Textos traduzidos na tela"],
  ["ESTREIA","Primeira apresentação"],["BILHETERIA","Onde se compram ingressos"],
  ["INGRESSO","Bilhete de entrada"],["PIPOCA","Milho estourado do cinema"],

];
CROSS_BANK = CROSS_BANK.filter((e,i,a)=>a.findIndex(x=>x[0]===e[0])===i);
const SEARCH_THEMES = [
  { name: "Bichinhos", words: ["GATO","CACHORRO","COELHO","CORUJA","PANDA","TIGRE","LEAO","PEIXE","PASSARO","BORBOLETA","CAVALO","TARTARUGA"] },
  { name: "Doces e frutas", words: ["MORANGO","BANANA","CHOCOLATE","BRIGADEIRO","SORVETE","PIPOCA","MELANCIA","ABACAXI","UVA","PERA","LIMAO","PUDIM"] },
  { name: "Céu e natureza", words: ["ESTRELA","LUA","NUVEM","CHUVA","ARCOIRIS","FLORESTA","MONTANHA","PRAIA","RIO","FLOR","JARDIM","COMETA"] },
  { name: "Era uma vez", words: ["CASTELO","PRINCESA","DRAGAO","FADA","MAGIA","COROA","SEREIA","TESOURO","PIRATA","REINO","FEITICO","VARINHA"] },
  { name: "Na escola", words: ["LIVRO","CADERNO","LAPIS","ESCOLA","MUSICA","DESENHO","LEITURA","HISTORIA","POESIA","TEATRO","CINEMA","DANCA"] },
  { name: "Cores", words: ["ROSA","LILAS","AZUL","VERDE","AMARELO","LARANJA","VERMELHO","BRANCO","PRETO","DOURADO","PRATA","TURQUESA"] },
  { name: "Viagem", words: ["MAPA","MALAS","AVIAO","TREM","NAVIO","HOTEL","PRAIA","CAMERA","PASSAPORTE","ROTEIRO","FAROL","PONTE"] },
  { name: "Em casa", words: ["COZINHA","QUARTO","SALA","VARANDA","TAPETE","ABAJUR","JANELA","PORTA","ESPELHO","SOFA","MESA","CADEIRA"] },
  { name: "Sentimentos", words: ["ALEGRIA","AMIZADE","SAUDADE","CALMA","CORAGEM","CARINHO","SONHO","ESPERANCA","GRATIDAO","TERNURA","CONFIANCA","PAZ"] },
  { name: "Do mar", words: ["BALEIA","GOLFINHO","POLVO","PEIXE","SEREIA","CONCHA","AREIA","ONDA","CORAL","TARTARUGA","CARANGUEJO","ESTRELA"] },
  { name: "Flores e jardim", words: ["VIOLETA","GIRASSOL","MARGARIDA","ORQUIDEA","ROSA","TULIPA","JARDIM","FOLHA","SEMENTE","BORBOLETA","JOANINHA","BEIJAFLOR"] },
  { name: "Música", words: ["VIOLAO","PIANO","FLAUTA","TAMBOR","VIOLINO","CANCAO","MELODIA","RITMO","CORAL","PALCO","DANCA","FESTA"] },
  { name: "Famosos", words: ["ANITTA","XUXA","NEYMAR","SHAKIRA","MADONNA","RIHANNA","LUDMILLA","MARILIA","CHICO","ELIS","RITA","SENNA","MARTA","ALOK"] },
  { name: "Palavras bonitas", words: ["AURORA","BRISA","HORIZONTE","ORVALHO","LABIRINTO","ENIGMA","METAFORA","GRATIDAO","DESTINO","MILAGRE","SERENATA","HUMILDADE"] },
  { name: "Profissões", words: ["MEDICO","PROFESSOR","BOMBEIRO","POLICIAL","COZINHEIRO","CANTOR","ATOR","PINTOR","ESCRITOR","JORNALISTA","ENGENHEIRO","ARQUITETO","DENTISTA","VETERINARIO"] },
  { name: "Brasil", words: ["SAMBA","CARNAVAL","FEIJOADA","BRIGADEIRO","CAPOEIRA","FORRO","AMAZONIA","PANTANAL","CERRADO","CAATINGA","FUTEBOL","PRAIA","ARRAIAL","QUADRILHA"] },
  { name: "Corpo humano", words: ["CABECA","OMBRO","JOELHO","COTOVELO","TORNOZELO","CORACAO","CEREBRO","PULMAO","ESTOMAGO","ESQUELETO","MUSCULO","SANGUE"] },
  { name: "Transportes", words: ["BICICLETA","MOTOCICLETA","ONIBUS","CAMINHAO","HELICOPTERO","SUBMARINO","FOGUETE","BALAO","CANOA","JANGADA","CHARRETE","BONDE"] },
  { name: "Festa junina", words: ["QUADRILHA","PAMONHA","CANJICA","PIPOCA","FOGUEIRA","BALAO","BANDEIRA","CORREIO","PESCARIA","ARGOLA","MILHO","AMENDOIM"] },
  { name: "Natal", words: ["NOEL","RENA","PRESÉPIO".replace("É","E"),"GUIRLANDA","PANETONE","CHESTER","PERU","FAROFA","RABANADA","ESTRELA","SINO","VELA"] },
  { name: "Praia e verão", words: ["BIQUINI","PROTETOR","GUARDA","CADEIRA","COCO","SORVETE","MERGULHO","SURF","JANGADA","CONCHA","AREIA","ONDA"] },
  { name: "Escola e faculdade", words: ["PROVA","AULA","LIVRO","CADERNO","BIBLIOTECA","PROFESSOR","ALUNO","DIPLOMA","FORMATURA","ESTAGIO","TCC","NOTA"] },
  { name: "Tecnologia", words: ["CELULAR","COMPUTADOR","INTERNET","APLICATIVO","SENHA","TECLADO","MOUSE","TELA","CAMERA","FONE","CARREGADOR","WIFI"] },
  { name: "Fazenda", words: ["VACA","CAVALO","GALINHA","PORCO","OVELHA","CABRA","PATO","PERU","MILHO","TRATOR","CELEIRO","HORTA"] },
  { name: "Comidinhas", words: ["PIZZA","QUEIJO","BOLO","CAFE","SUCO","SALADA","SOPA","ARROZ","FEIJAO","TORRADA","PANQUECA","OMELETE"] },
];
const CRYPTO_PHRASES = {
  mfacil: [
    "O GATO MIA", "A LUA E LINDA", "EU AMO BOLO", "O SOL BRILHA",
    "FLOR ROSA", "MEU LIVRO", "A FADA VOA", "DOCE DE UVA",
    "O MAR AZUL", "PATINHA FOFA",
  ],
  facil: [
    "O GATO DORME NO SOFA", "A LUA BRILHA NO CEU", "EU AMO LER LIVROS",
    "O SOL NASCE CEDINHO", "FLORES NO JARDIM", "BOLO DE CHOCOLATE",
    "A ESTRELA CAIU DO CEU", "PATINHAS NA AREIA",
    "O COELHO PULA NO CAMPO", "CHUVA LA FORA E CAFE AQUI",
    "A BORBOLETA VOA LIVRE", "MEU LIVRO FAVORITO",
    "O MAR ESTA CALMO HOJE", "FLORES AMARELAS NO VASO",
    "A CORUJA VE A NOITE", "PIPOCA E FILME BOM",
    "O TREM PASSA APITANDO", "BRILHA BRILHA ESTRELINHA",
    "A FADA MORA NO JARDIM", "DOCE DE LEITE QUENTINHO",
    "A IRMA ROUBOU MINHA BLUSA", "HIPOPOTAMO SO NO TEMA ANIMAL",
    "BINGO COM CARTELA DO LADO", "SEM DICA NO ADIVINHA",
  ],
  medio: [
    "QUEM TEM UM LIVRO NUNCA ESTA SOZINHO",
    "A PACIENCIA E A CHAVE DE TODOS OS ENIGMAS",
    "DEPOIS DA CHUVA SEMPRE VEM O ARCO IRIS",
    "UM GATO QUE DORME SONHA COM ESTRELAS",
    "A LEITURA ABRE PORTAS PARA OUTROS MUNDOS",
    "PEQUENOS PASSOS TAMBEM LEVAM LONGE",
    "CADA PAGINA GUARDA UM PEQUENO TESOURO",
    "A AMIZADE FLORESCE ONDE HA CARINHO",
    "QUEM PLANTA SONHOS COLHE ESTRELAS",
    "O SILENCIO DA NOITE CONTA HISTORIAS",
    "UM ABRACO APERTADO CURA QUASE TUDO",
    "A CORAGEM COMECA COM UM PRIMEIRO PASSO",
    "NAVEGAR E PRECISO SONHAR E ESSENCIAL",
    "A BELEZA MORA NAS COISAS SIMPLES",
    "TODO DIA E UMA PAGINA EM BRANCO",
    "GUARDE O QUE TE FAZ SORRIR",
  ],
  dificil: [
    "A IMAGINACAO E A UNICA ARMA NA GUERRA CONTRA A REALIDADE",
    "QUEM NAO LE VIVE APENAS UMA VIDA QUEM LE VIVE MIL",
    "O UNIVERSO INTEIRO CABE DENTRO DE UM CORACAO TRANQUILO",
    "ENTRE O SONHO E A VIGILIA MORA A POESIA DE CADA DIA",
    "A CURIOSIDADE E A MAIS BONITA FORMA DE CORAGEM",
    "ENTRE O QUE FOMOS E O QUE SEREMOS MORA O AGORA",
    "A MEMORIA E UM JARDIM QUE FLORESCE NO INVERNO",
    "QUEM PROCURA A VERDADE ENCONTRA PRIMEIRO A SI MESMO",
    "O TEMPO TECE COM FIOS INVISIVEIS A NOSSA HISTORIA",
    "HA LUGARES QUE SO EXISTEM DENTRO DA GENTE",
    "A ESPERANCA E A ULTIMA ESTRELA A SE APAGAR",
    "LER E VIAJAR SEM SAIR DO LUGAR E VOLTAR OUTRO",
    "O CORACAO CONHECE CAMINHOS QUE A RAZAO DESCONHECE",
  ],
  expert: [
    "A LINGUAGEM E A CASA DO SER E NELA HABITA O HOMEM",
    "ENTRE O INSTANTE E A ETERNIDADE FLORESCE A CONSCIENCIA",
    "QUEM ATRAVESSA O DESERTO APRENDE A ESCUTAR O VENTO",
    "A ARTE DE VIVER CONSISTE EM TRANSFORMAR O ACASO EM DESTINO",
    "NO LABIRINTO DA MEMORIA CADA ESQUINA GUARDA UM ENIGMA",
    "O UNIVERSO NAO TEM OBRIGACAO DE FAZER SENTIDO PARA NOS",
  ],
};

/* ================= gerador de grade cruzada =================
   Coloca palavras se cruzando (como palavra cruzada / Letrex).
   Retorna {rows, cols, cells:Map "r,c"->letra, slots:[{dir,r,c,answer,clue}]} */
function generateCrossGrid(bank, opts) {
  const { target, minLen, maxLen, maxSize } = opts;
  const pool = bank.filter(([w]) => w.length >= minLen && w.length <= maxLen);
  let best = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const words = shuffle(pool);
    const placed = [];           // {word, clue, r, c, dir}
    const grid = new Map();      // "r,c" -> letra
    const key = (r, c) => r + "," + c;
    let bMinR = 0, bMaxR = 0, bMinC = 0, bMaxC = 0;
    const canPlace = (word, r, c, dir) => {
      const dr = dir === "V" ? 1 : 0, dc = dir === "H" ? 1 : 0;
      // mantém a grade dentro do tamanho máximo (senão o difícil estoura)
      const endR = r + dr * (word.length - 1), endC = c + dc * (word.length - 1);
      if (Math.max(bMaxR, endR) - Math.min(bMinR, r) + 1 > maxSize) return false;
      if (Math.max(bMaxC, endC) - Math.min(bMinC, c) + 1 > maxSize) return false;
      if (grid.has(key(r - dr, c - dc)) || grid.has(key(r + dr * word.length, c + dc * word.length))) return false;
      let crosses = 0;
      for (let i = 0; i < word.length; i++) {
        const rr = r + dr * i, cc = c + dc * i, cur = grid.get(key(rr, cc));
        if (cur) { if (cur !== word[i]) return false; crosses++; }
        else {
          // vizinhos perpendiculares não podem criar palavras coladas
          if (grid.has(key(rr + dc, cc + dr)) || grid.has(key(rr - dc, cc - dr))) return false;
        }
      }
      return crosses > 0;
    };
    const place = (word, clue, r, c, dir) => {
      const dr = dir === "V" ? 1 : 0, dc = dir === "H" ? 1 : 0;
      for (let i = 0; i < word.length; i++) grid.set(key(r + dr * i, c + dc * i), word[i]);
      bMinR = Math.min(bMinR, r); bMaxR = Math.max(bMaxR, r + dr * (word.length - 1));
      bMinC = Math.min(bMinC, c); bMaxC = Math.max(bMaxC, c + dc * (word.length - 1));
      placed.push({ word, clue, r, c, dir });
    };
    const first = words.find(([w]) => w.length >= 4) || words[0];
    place(first[0], first[1], 0, 0, "H");
    for (const [word, clue] of words) {
      if (placed.length >= target) break;
      if (placed.some((p) => p.word === word)) continue;
      const spots = [];
      for (let i = 0; i < word.length; i++) {
        for (const [k, ch] of grid) {
          if (ch !== word[i]) continue;
          const [r, c] = k.split(",").map(Number);
          if (canPlace(word, r - i, c, "V")) spots.push([r - i, c, "V"]);
          if (canPlace(word, r, c - i, "H")) spots.push([r, c - i, "H"]);
        }
      }
      if (spots.length) { const [r, c, dir] = choice(spots); place(word, clue, r, c, dir); }
    }
    if (placed.length < 3) continue;
    let minR = 1e9, maxR = -1e9, minC = 1e9, maxC = -1e9;
    for (const k of grid.keys()) {
      const [r, c] = k.split(",").map(Number);
      minR = Math.min(minR, r); maxR = Math.max(maxR, r); minC = Math.min(minC, c); maxC = Math.max(maxC, c);
    }
    const rows = maxR - minR + 1, cols = maxC - minC + 1;
    if (rows > maxSize || cols > maxSize) continue;
    const cells = new Map();
    for (const [k, ch] of grid) { const [r, c] = k.split(",").map(Number); cells.set((r - minR) + "," + (c - minC), ch); }
    const slots = placed.map((p) => ({ dir: p.dir, r: p.r - minR, c: p.c - minC, answer: p.word, clue: p.clue }));
    const result = { rows, cols, cells, slots };
    if (!best || slots.length > best.slots.length) best = result;
    if (slots.length >= target) break;
  }
  if (!best && target > 5) return generateCrossGrid(bank, { ...opts, target: target - 2 });
  return best;
}
function numberSlots(slots) {
  const starts = new Map();
  for (const s of slots) {
    const k = s.r + "," + s.c;
    if (!starts.has(k)) starts.set(k, { r: s.r, c: s.c });
  }
  [...starts.values()].sort((a, b) => a.r - b.r || a.c - b.c)
    .forEach((p, i) => { p.n = i + 1; });
  for (const s of slots) s.n = starts.get(s.r + "," + s.c).n;
  return starts;
}
const slotCells = (s) => Array.from({ length: s.answer.length }, (_, i) =>
  [s.r + (s.dir === "V" ? i : 0), s.c + (s.dir === "H" ? i : 0)]);

/* ================= caça-palavras ================= */
function generateWordSearch(level) {
  const cfg = {
    mfacil:  { size: 7,  count: 4,  dirs: [[0,1],[1,0]] },
    facil:   { size: 8,  count: 5,  dirs: [[0,1],[1,0]] },
    medio:   { size: 11, count: 8,  dirs: [[0,1],[1,0],[1,1],[1,-1]] },
    dificil: { size: 14, count: 11, dirs: [[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]] },
    expert:  { size: 16, count: 14, dirs: [[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]] },
  }[level];
  const theme = choiceFresh("caca-tema", SEARCH_THEMES);
  const words = shuffle(theme.words.filter((w) => w.length <= cfg.size))
    .sort((a, b) => b.length - a.length).slice(0, cfg.count);
  for (let attempt = 0; attempt < 80; attempt++) {
    const grid = Array.from({ length: cfg.size }, () => Array(cfg.size).fill(""));
    const placed = [];
    let ok = true;
    for (const word of words) {
      let done = false;
      for (let t = 0; t < 300 && !done; t++) {
        const [dr, dc] = choice(cfg.dirs);
        const r = rand(cfg.size), c = rand(cfg.size);
        const er = r + dr * (word.length - 1), ec = c + dc * (word.length - 1);
        if (er < 0 || er >= cfg.size || ec < 0 || ec >= cfg.size) continue;
        let fits = true;
        for (let i = 0; i < word.length; i++) {
          const cur = grid[r + dr * i][c + dc * i];
          if (cur && cur !== word[i]) { fits = false; break; }
        }
        if (!fits) continue;
        const cells = [];
        for (let i = 0; i < word.length; i++) {
          grid[r + dr * i][c + dc * i] = word[i];
          cells.push([r + dr * i, c + dc * i]);
        }
        placed.push({ word, cells });
        done = true;
      }
      if (!done) { ok = false; break; }
    }
    if (!ok) continue;
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < cfg.size; r++)
      for (let c = 0; c < cfg.size; c++)
        if (!grid[r][c]) grid[r][c] = letters[rand(26)];
    return { size: cfg.size, grid, placed, theme: theme.name };
  }
  return null;
}

/* ================= Numerex (grade de números) ================= */
const NUMEREX_PATTERNS = {
  mfacil: [
    ["...", ".#.", "..."],
    ["..#", "...", "#.."],
    ["...", "#.#", "..."],
  ],
  facil: [
    ["....", ".#.#", "....", "#.#."],
    ["...#", "....", "#.#.", "...."],
    ["....", "#..#", "....", ".##."],
    [".#..", "....", "..#.", "...."],
    ["....", "..#.", ".#..", "...."],
  ],
  medio: [
    [".....", ".#.#.", ".....", ".#.#.", "....."],
    ["....#.", ".#....", "....#.", ".#....", "......"],
    [".....", "#...#", ".....", ".#.#.", "....."],
    ["..#..", ".....", "#...#", ".....", "..#.."],
    [".....", ".###.", ".....", ".###.", "....."],
  ],
  dificil: [
    [".......", ".#.#.#.", ".......", ".#.#.#.", ".......", ".#.#.#.", "......."],
    ["......#", ".#.....", "....#..", "..#....", ".....#.", ".#.....", "#......"],
    [".......", "#.....#", ".......", "...#...", ".......", "#.....#", "......."],
    ["...#...", ".......", ".#...#.", ".......", ".#...#.", ".......", "...#..."],
    [".......", ".#.#.#.", ".......", "#.....#", ".......", ".#.#.#.", "......."],
  ],
  expert: [
    ["........", ".#.#.#.#", "........", "#.#.#.#.", "........", ".#.#.#.#", "........", "#.#.#.#."],
    ["...#....", "........", ".#....#.", "........", "....#...", "........", ".#....#.", "........"],
    ["........", "#......#", "........", "...##...", "........", "#......#", "........", ".#....#."],
  ],
};
function slotsFromPattern(pattern) {
  const rows = pattern.length, cols = pattern[0].length, slots = [];
  const open = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && pattern[r][c] === ".";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!open(r, c)) continue;
    if (!open(r, c - 1) && open(r, c + 1)) {
      let len = 0; while (open(r, c + len)) len++;
      if (len >= 2) slots.push({ dir: "H", r, c, len });
    }
    if (!open(r - 1, c) && open(r + 1, c)) {
      let len = 0; while (open(r + len, c)) len++;
      if (len >= 2) slots.push({ dir: "V", r, c, len });
    }
  }
  return { rows, cols, slots };
}
function generateNumerex(level) {
  const pattern = choiceFresh("numerex-" + level, NUMEREX_PATTERNS[level]);
  const { rows, cols, slots } = slotsFromPattern(pattern);
  for (let attempt = 0; attempt < 200; attempt++) {
    const digits = new Map();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      if (pattern[r][c] === ".") digits.set(r + "," + c, String(rand(10)));
    const answers = slots.map((s) => {
      s.answer = Array.from({ length: s.len }, (_, i) =>
        digits.get((s.r + (s.dir === "V" ? i : 0)) + "," + (s.c + (s.dir === "H" ? i : 0)))).join("");
      return s.answer;
    });
    if (answers.some((a) => a[0] === "0")) continue;
    if (new Set(answers).size !== answers.length) continue;
    const cells = new Map(digits);
    return { rows, cols, cells, slots: slots.map((s) => ({ ...s })), pattern };
  }
  return null;
}

/* ================= Sudoku ================= */
function sudokuSolutions(grid, limit) {
  const g = grid.slice(); let count = 0; let first = null;
  const candidates = (i) => {
    const r = Math.floor(i / 9), c = i % 9, used = new Set();
    for (let k = 0; k < 9; k++) { used.add(g[r * 9 + k]); used.add(g[k * 9 + c]); }
    const br = r - (r % 3), bc = c - (c % 3);
    for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) used.add(g[(br + dr) * 9 + bc + dc]);
    return [1,2,3,4,5,6,7,8,9].filter((n) => !used.has(n));
  };
  (function solve() {
    if (count >= limit) return;
    let bestI = -1, bestC = null;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const cand = candidates(i);
      if (!cand.length) return;
      if (!bestC || cand.length < bestC.length) { bestI = i; bestC = cand; if (cand.length === 1) break; }
    }
    if (bestI === -1) { count++; if (!first) first = g.slice(); return; }
    for (const n of bestC) { g[bestI] = n; solve(); g[bestI] = 0; if (count >= limit) return; }
  })();
  return { count, first };
}
function generateSudoku(level) {
  const removeTarget = { mfacil: 28, facil: 36, medio: 47, dificil: 55, expert: 60 }[level];
  const full = new Array(81).fill(0);
  (function fill(i) {
    if (i === 81) return true;
    if (full[i]) return fill(i + 1);
    for (const n of shuffle([1,2,3,4,5,6,7,8,9])) {
      const r = Math.floor(i / 9), c = i % 9; let ok = true;
      for (let k = 0; k < 9 && ok; k++)
        if (full[r * 9 + k] === n || full[k * 9 + c] === n) ok = false;
      const br = r - (r % 3), bc = c - (c % 3);
      for (let dr = 0; dr < 3 && ok; dr++) for (let dc = 0; dc < 3 && ok; dc++)
        if (full[(br + dr) * 9 + bc + dc] === n) ok = false;
      if (!ok) continue;
      full[i] = n; if (fill(i + 1)) return true; full[i] = 0;
    }
    return false;
  })(0);
  const puzzle = full.slice();
  let removed = 0;
  for (const i of shuffle([...Array(81).keys()])) {
    if (removed >= removeTarget) break;
    const backup = puzzle[i]; puzzle[i] = 0;
    if (sudokuSolutions(puzzle, 2).count !== 1) puzzle[i] = backup;
    else removed++;
  }
  return { puzzle, solution: full, givens: puzzle.map((v) => v !== 0) };
}
const sudokuValidComplete = (g) => g.every((v) => v >= 1 && v <= 9) &&
  sudokuSolutions(g.map((v) => v), 1).count === 1 &&
  (() => { // confere linhas/colunas/blocos sem repetir
    for (let u = 0; u < 9; u++) {
      const row = new Set(), col = new Set(), box = new Set();
      for (let k = 0; k < 9; k++) {
        row.add(g[u * 9 + k]); col.add(g[k * 9 + u]);
        box.add(g[(Math.floor(u / 3) * 3 + Math.floor(k / 3)) * 9 + (u % 3) * 3 + (k % 3)]);
      }
      if (row.size < 9 || col.size < 9 || box.size < 9) return false;
    }
    return true;
  })();

/* ================= Criptograma ================= */
function generateCrypto(level) {
  const phrase = stripAccents(choiceFresh("cripto-" + level, CRYPTO_PHRASES[level]));
  const letters = [...new Set(phrase.replace(/[^A-Z]/g, ""))];
  const codes = shuffle([...Array(26).keys()].map((i) => i + 1)).slice(0, letters.length);
  const codeOf = {}; letters.forEach((ch, i) => { codeOf[ch] = codes[i]; });
  const giveCount = { mfacil: Math.ceil(letters.length / 2), facil: Math.ceil(letters.length / 3), medio: 2, dificil: 0, expert: 0 }[level];
  const given = shuffle(letters).slice(0, giveCount);
  return { phrase, codeOf, given };
}

/* ================= Senha Secreta ================= */
const PEG_COLORS = [
  { name: "Estrela", css: "#f6c453", symbol: "★" },
  { name: "Coração", css: "#ef7fae", symbol: "♡" },
  { name: "Lua",     css: "#9b7ede", symbol: "☾" },
  { name: "Sol",     css: "#f2994a", symbol: "☀" },
  { name: "Flor",    css: "#38b8b2", symbol: "✿" },
  { name: "Losango", css: "#5aa9e6", symbol: "◆" },
  { name: "Círculo", css: "#4fbf8f", symbol: "●" },
  { name: "Triângulo", css: "#e05a6b", symbol: "▲" },
];
function mastermindScore(secret, guess) {
  let exact = 0; const sRest = [], gRest = [];
  secret.forEach((s, i) => { if (s === guess[i]) exact++; else { sRest.push(s); gRest.push(guess[i]); } });
  let colorOnly = 0;
  for (const g of gRest) { const i = sRest.indexOf(g); if (i >= 0) { colorOnly++; sRest.splice(i, 1); } }
  return { exact, colorOnly };
}
function generateSenha(level) {
  const cfg = {
    mfacil:  { pegs: 3, colors: 5, tries: 14 },
    facil:   { pegs: 4, colors: 6, tries: 12 },
    medio:   { pegs: 4, colors: 7, tries: 10 },
    dificil: { pegs: 5, colors: 8, tries: 10 },
    expert:  { pegs: 6, colors: 8, tries: 10 },
  }[level];
  const secret = Array.from({ length: cfg.pegs }, () => rand(cfg.colors));
  return { ...cfg, secret };
}


/* ================= Forca e Adivinha a Palavra ================= */
const GUESS_WORDS = {
  3: ["SOL","LUA","MAR","RIO","CEU","UVA","OVO","PAO","MAE","PAI","CHA","MEL","SAL","COR","LUZ","PAZ","ASA","AVO","TIA","TIO","REI","LEI","VOZ","VEZ","MES","ANO","DIA","SOM","TOM","FIM","RUA","MAO","PES","BEM","BOM","DOM","SIM","NAO","MAS","ELA","ELE","NOS","SER","TER","VER","DAR","LER","RIR"],
  4: ["BOLA","CASA","MESA","PATO","RATO","SAPO","LOBO","URSO","FOCA","VACA","GALO","PERA","UVAS","BOLO","SUCO","CAFE","PIPA","REDE","VELA","FITA","LACO","ANEL","OURO","NEVE","GELO","FOGO","ILHA","LAGO","FLOR","ROSA","AZUL","ROXO","DOCE","AMOR","VIDA","ALMA","CEUS","MARE",],
  5: ["LIVRO","GATOS","PRAIA","NOITE","TARDE","MANHA","FESTA","DANCA","CANTO","VERSO","PROSA","CONTO","FADAS","MAGIA","REINO","COROA","NAVIO","BARCO","CARRO","PONTE","TORRE","CAMPO","SERRA","NUVEM","CHUVA","BRISA","BOLOS","DOCES","CORES","LUZES","VOZES","MARES","VENTO","TERRA","FOLHA","PEDRA","AREIA","CORAL","PEIXE","TIGRE","PANDA",],
  7: ["ESTRELA","CORACAO","MORANGO","CASTELO","TESOURO","CADERNO","TESOURA","INVERNO","PLANETA","GALAXIA","PASSARO","ABACAXI","SORVETE","ESPELHO","RELOGIO","ROMANCE","AMIZADE","FAMILIA","SAUDADE","ALEGRIA","CORAGEM","SEGREDO","BUSSOLA","FAZENDA","VIOLETA","COZINHA","VARANDA","MOCHILA","MEMORIA","PASSADO","GUARDAS","PINGUIM"],
  6: ["VIAGEM","CIDADE","BALEIA","QUARTO","TAPETE","ABAJUR","CANETA","DIARIO","FUTURO","JANELA","FLAUTA","CINEMA","TEATRO","POESIA","BANANA","PIPOCA","QUEIJO","SALADA","PANELA","COLHER","QUADRO",],
};
function guessBank(len) {
  const fromCross = CROSS_BANK.map(([w]) => w).filter((w) => w.length === len);
  return [...new Set([...fromCross, ...GUESS_WORDS[len].filter((w) => w.length === len)])];
}
function scoreGuess(secret, guess) {
  const res = Array(secret.length).fill("absent");
  const rest = {};
  for (let i = 0; i < secret.length; i++) {
    if (guess[i] === secret[i]) res[i] = "right";
    else rest[secret[i]] = (rest[secret[i]] || 0) + 1;
  }
  for (let i = 0; i < secret.length; i++) {
    if (res[i] === "right") continue;
    if (rest[guess[i]] > 0) { res[i] = "present"; rest[guess[i]]--; }
  }
  return res;
}

const FORCA_TEMAS = [
  ["Animais", "GATO CACHORRO PASSARO PEIXE COELHO CAVALO LEAO TIGRE PANDA CORUJA BALEIA GOLFINHO POLVO CARANGUEJO PINGUIM FLAMINGO BEIJAFLOR JOANINHA VAGALUME GRILO BORBOLETA DRAGAO SEREIA FADA"],
  ["Fruta", "MORANGO BANANA MACA UVA PERA LIMAO ABACAXI MELANCIA"],
  ["Comidas e doces", "BOLO CAFE CHOCOLATE PIZZA SORVETE PIPOCA BRIGADEIRO PUDIM QUEIJO"],
  ["Natureza e céu", "LUA SOL MAR FLOR CHUVA NUVEM ARCOIRIS PRAIA RIO MONTANHA FLORESTA JARDIM NOITE AMANHECER CREPUSCULO INVERNO VERAO OUTONO PRIMAVERA NEVE GELO FOGO VENTO TERRA CEU PLANETA COMETA GALAXIA ESTRELA VIOLETA GIRASSOL MARGARIDA ORQUIDEA"],
  ["Fantasia e aventura", "CASTELO COROA MAGIA TESOURO PIRATA NAVIO MAPA BUSSOLA FAROL AVENTURA VIAGEM MISTERIO SEGREDO"],
  ["Casa e objetos", "JANELA PORTA ESPELHO RELOGIO CHAVE GUARDACHUVA COZINHA QUARTO SALA VARANDA TAPETE ABAJUR CANETA BORRACHA LAPIS CADERNO TESOURA LIVRO PONTE"],
  ["Arte e diversão", "MUSICA DANCA FESTA BALAO PRESENTE VIOLAO PIANO FLAUTA BIBLIOTECA CINEMA TEATRO POESIA ROMANCE ESCOLA BICICLETA TREM AVIAO"],
  ["Sentimentos", "CORACAO ABRACO BEIJO SONHO AMIZADE FAMILIA SAUDADE ALEGRIA CALMA CORAGEM"],
  ["Lugares", "CIDADE VILA FAZENDA HORTA"],
  ["Profissões", "MEDICO BOMBEIRO POLICIAL COZINHEIRO CANTOR PINTOR ESCRITOR JORNALISTA ENGENHEIRO ARQUITETO DENTISTA"],
  ["Brasil", "SAMBA CARNAVAL FEIJOADA CAPOEIRA FORRO AMAZONIA PANTANAL CERRADO CAATINGA FUTEBOL"],
  ["Corpo humano", "CABECA OMBRO JOELHO COTOVELO CEREBRO PULMAO ESTOMAGO ESQUELETO MUSCULO SANGUE CORACAO"],
  ["Transportes", "BICICLETA ONIBUS CAMINHAO HELICOPTERO SUBMARINO FOGUETE CANOA JANGADA BONDE TREM AVIAO NAVIO"],
  ["Festa junina", "QUADRILHA PAMONHA CANJICA FOGUEIRA PESCARIA AMENDOIM PIPOCA BALAO"],
  ["Famosos", "ANITTA IVETE XUXA PELE NEYMAR GISELE SHAKIRA MADONNA BEYONCE RIHANNA ADELE ARIANA TAYLOR SELENA MILEY LUDMILLA IZA PABLLO GLORIA MARILIA CHICO CAETANO ELIS RITA RAUL TIM JORGE ZECA ALCIONE MACHADO CLARICE CECILIA DRUMMOND VINICIUS MONTEIRO TARSILA PORTINARI OSCAR SANTOS SENNA MARTA REBECA RAYSSA ALOK FERNANDA WAGNER LAZARO TAIS CHAPLIN FRIDA PICASSO EINSTEIN CURIE SHAKESPEARE CERVANTES DANTE"],
];
function forcaTema(word) {
  for (const [tema, palavras] of FORCA_TEMAS) if (palavras.split(" ").includes(word)) return tema;
  return "Coisas do dia a dia";
}
function generateForca(level) {
  const cfg = { mfacil: [3, 4], facil: [4, 5], medio: [6, 7], dificil: [8, 99], expert: [9, 99] }[level];
  const pool = CROSS_BANK.filter(([w]) => w.length >= cfg[0] && w.length <= cfg[1]);
  const [word, clue] = choiceFresh("forca-" + level, pool);
  return { word, clue, tema: forcaTema(word), maxErrors: { mfacil: 6, facil: 6, medio: 6, dificil: 6, expert: 5 }[level] };
}
function generateAdivinha(level) {
  const len = { mfacil: 3, facil: 4, medio: 5, dificil: 6, expert: 7 }[level];
  const word = choiceFresh("adivinha-" + level, guessBank(len));
  return { word, len, tries: 6 };
}


/* ================= Escada de Palavras ================= */
const ESCADA_WORDS = "CASA CAMA CAPA CARA CATA CAIA SAIA RAIO GATO PATO RATO MATO JATO FATO BOLA COLA MOLA SOLA ROLA VELA BELA TELA SELA PELA DELA NELA MESA ROSA FLOR FRIO TRIO BOLO SOLO ROLO SUCO SECO CAFE PIPA REDE PEDE SEDE MEDE CEDE FITA RITA OURO NEVE DEVE GELO PELO SELO ZELO FOGO JOGO ILHA MAGO PAGO VAGO AZUL ROXO DOCE DOZE AMOR AMAR VIDA ALMA MARE PARE FADA NADA CADA TREM MALA SALA FALA CALA BALA VALA GALA RALA TALA DAMA FAMA LAMA MAMA RAMA SAMA TAMA MAPA PAPA RAPA TAPA MARA PARA RARA SARA TARA VARA DATA FATA GATA LATA MATA NATA PATA RATA TATA VATA CEIA MEIA TEIA VEIA COPO TOPO COCO MOCO POCO SOCO TOCO DADO LADO NADO FACA MACA RACA TACA VACA DEDO MEDO CEDO BOCA TOCA AULA NOTA TEMA LOJA VILA MOTO SOFA FOTO PENA CENA BICO FICO MICO PICO RICO TICO BOTA COTA GOTA JOTA MOTA ROTA BOTE MOTE NOTE POTE ROTE CANO DANO MANO PANO CIMA MIMA PIMA RIMA CINO DINO FINO MINO NINO PINO RINO SINO TINO VINO SOPA CORA DORA FORA GORA HORA MORA CUBO DICA FICA MICA PICA RICA TICA DONA MONA RONA DOSE POSE ROSE FIGO MIGO RIGO FILA MILA PILA GALO MALO PALO RALO SALO TALO VALO GELA MELA GEMA LEMA MEMA PEMA REMA SEMA GIRA MIRA PIRA TIRA VIRA GIRO MIRO PIRO TIRO VIRO GOMA ROMA TOMA JACA LACA PACA SACA JALA LALA NALA PALA JAMA NAMA PAMA VAMA JARA LARA NARA JATA SATA LATO NATO TATO POGO ROGO TOGO JONA TACO MANA PEGA PITA MODO TODO TOPA POSA MOVA NOVA NOVO MUAR PUAR RUAR SUAR TUAR RUBO SUBO TUBO SUCA MUDO NUDO PUDO RUDO SUDO TUDO SUGA SUGO MULA NULA PULA RULA SULA TULA MUNA NUNA PUNA RUNA SUNA TUNA MUTA NUTA PUTA RUTA SUTA TUTA MUTO NUTO PUTO RUTO SUTO TUTO MUVA NUVA PUVA RUVA SUVA TUVA".split(" ");

/* Dicionário compartilhado do Gatex: uma lista só, usada em todos os jogos
   de palavras para aceitar palavra de verdade (e barrar inventada). */
const DICIONARIO_EXTRA = ("ABRE ABRI ACASO ACENDE ACESA ACESO ACHA ACHOU ACIMA ACORDA ACORDO ADORA AFASTO AGORA AGUA AINDA AJUDA ALADO ALADO ALARME ALBUM ALDEIA ALEGRIA ALEMAO ALERTA ALFACE ALGODAO ALGUM ALGUMA ALHO ALIADO ALIMENTO ALMA ALMOCO ALTO ALTURA ALUGUEL ALUNA ALUNO ALVORADA AMA AMARELO AMARGO AMASSA AMASSO AMBAR AMBIENTE AMEACA AMENDOIM AMIGA AMIGO AMIZADE AMOR AMOSTRA AMPLA AMPLO ANANAS ANDA ANDAR ANDOU ANEL ANEXO ANIMA ANIMAL ANIMO ANJO ANO ANOITECE ANSIA ANTE ANTES ANTIGO ANUNCIA ANUNCIO AO APAGA APAGAR APARELHO APARTAMENTO APELIDO APENAS APERTO APETITE APITO APLAUDE APOIA APOIO APONTA APOSENTA APOSTA APRENDE APRESENTA APRESSA APROVA APROVEITA AQUARELA AQUECE AQUELE AQUI ARAME ARANHA ARARA ARBUSTO ARCA ARCO ARDE AREIA ARENA ARGILA ARGOLA ARMA ARMARIO ARMAZEM AROMA ARQUIVO ARRASTA ARREDOR ARREPIO ARROZ ARTE ARTESAO ARTIGO ARTISTA ARVORE ASA ASAS ASILO ASMA ASNO ASPEREZA ASSADO ASSALTO ASSENTO ASSIM ASSINA ASSINA ASSINATURA ASSISTE ASSOBIO ASSOCIA ASSOMBRA ASSUNTO ASTRO ATA ATACA ATADO ATALHO ATAQUE ATE ATENCAO ATENDE ATENTO ATITUDE ATIVIDADE ATIVO ATLETA ATMOSFERA ATO ATOR ATRAS ATRASO ATRAVES ATREVIDO ATRITO ATUAL ATUA ATUALIZA AUDACIA AUDIO AULA AUMENTA AUMENTO AURORA AUSENCIA AUSENTE AUTO AUTOR AUTORA AVANCA AVANCO AVE AVEL A VELHA AVENIDA AVENTAL AVENTURA AVERSAO AVIAO AVISA AVISO AVISTA AVO AVOS AXE AZAR AZEITE AZEITONA AZIA AZUL BACIA BACON BADALO BAGA BAGAGEM BAGUNCA BAIA BAILA BAILE BAIRRO BAIXA BAIXO BALA BALADA BALANCA BALANCO BALAO BALCAO BALDE BALELA BALEIA BALIZA BALNEARIO BALSA BAMBINO BAMBU BANANA BANCA BANCO BANDA BANDEIRA BANDEJA BANDIDO BANDOLIM BANHEIRO BANHO BANQUETE BANQUINHO BAR BARALHO BARATA BARATO BARBA BARBEIRO BARBUDO BARCA BARCO BARDA BARGANHA BARONESA BARQUINHO BARRA BARRACA BARRAGEM BARRANCO BARREIRA BARRIGA BARRIL BARRINHA BARRO BARULHO BASE BASICO BASQUETE BASTA BASTANTE BASTAO BASTIDOR BATALHA BATALHAO BATATA BATE BATEDOR BATEDEIRA BATERIA BATIDA BATIDO BATINA BATISMO BATOM BATUQUE BAUNILHA BAZAR BEBE BEBEDEIRO BEBER BEBIDA BECA BECO BEDEL BEIJA BEIJO BEIJOQUEIRO BEIRA BEIRADA BELEZA BELGA BELICHE BELISCA BELISCAO BELO BEM BENCAO BENDA BENEFICIO BENEVOLO BENGA BENIGNO BENJAMIM BENTO BENZINA BERCO BERIMBAU BERLINDA BERLOQUE BERMUDA BERNE BERRA BERRO BERTA BESOURO BESTA BESTEIRA BETERRABA BEZERRO BIBLIA BIBLIOTECA BICADA BICHEIRO BICHO BICICLETA BICO BIDAO BIDET BIENAL BIFE BIFURCA BIFURCACAO BIGODE BIGORNA BIJUTERIA BILHA BILHAR BILHETE BILHETERIA BILHOES BILIONARIO BILIS BILOCA BILRO BILRO").split(" ");
const DICIONARIO_GATEX = new Set([
  ...CROSS_BANK.map(([w]) => w),
  ...SEARCH_THEMES.flatMap((t) => t.words),
  ...Object.values(GUESS_WORDS).flat(),
  ...ESCADA_WORDS,
  ...DICIONARIO_EXTRA,
]);
function palavraNoDicionario(w){ return DICIONARIO_GATEX.has(stripAccents(w||"")); }
function escadaNeighbors(word, bank) {
  const out = [];
  for (let i = 0; i < word.length; i++)
    for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
      const next = word.slice(0, i) + ch + word.slice(i + 1);
      if (next !== word && bank.has(next)) out.push(next);
    }
  return out;
}
function escadaPath(from, to, bank) {
  if (from === to) return [from];
  const prev = new Map([[from, null]]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    for (const next of escadaNeighbors(cur, bank)) {
      if (prev.has(next)) continue;
      prev.set(next, cur);
      if (next === to) {
        const path = [to];
        let p = cur;
        while (p) { path.unshift(p); p = prev.get(p); }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}
function generateEscada(level) {
  const bank = new Set([...DICIONARIO_GATEX].filter((w) => w.length === 4));
  const distRange = { mfacil: [2, 3], facil: [3, 4], medio: [4, 5], dificil: [5, 7], expert: [7, 12] }[level];
  const common = guessBank(4);
  for (let attempt = 0; attempt < 60; attempt++) {
    const start = choiceFresh("escada-" + level, common);
    const dist = new Map([[start, 0]]);
    const queue = [start];
    while (queue.length) {
      const cur = queue.shift();
      for (const next of escadaNeighbors(cur, bank)) {
        if (dist.has(next)) continue;
        dist.set(next, dist.get(cur) + 1);
        queue.push(next);
      }
    }
    const targets = [...dist.entries()]
      .filter(([w, d]) => d >= distRange[0] && d <= distRange[1] && common.includes(w))
      .map(([w]) => w);
    if (!targets.length) continue;
    const target = choice(targets);
    return { start, target, par: dist.get(target), bank };
  }
  return { start: "GATO", target: "RATO", par: 2, bank };
}


/* ================= Bingo ================= */
const BINGO_SYMBOLS = ["★","♡","☾","☀","✿","◆","●","▲","✦","♛","⚑","☁","✚","♫","☂","⚘","✧","♥","♦","♠","♣","☯","✩","❀","⬟","⬢","◐","◑","✿","♡"];
const BINGO_DRAWINGS = ["🧸","🐱","🐰","🐣","🦄","🌸","🌷","🎀","🧁","🍓","🍒","🍑","🍰","🍩","🍭","🌈","⭐","🌙","☁️","🦋","🐾","💜","🩷","🫧","🍮","🎈","🌼","🍇","🍨","🐥","🦩","🍦","🎵","🌟","🐼","🦢","🍬","🪷","🐨","🌺"];
function bingoCardItems(mode) {
  if (mode === "numeros") {
    const card = [];
    for (let c = 0; c < 5; c++) {
      const pool = shuffle(Array.from({ length: 15 }, (_, i) => String(c * 15 + i + 1))).slice(0, 5)
        .sort((a, b) => Number(a) - Number(b));
      for (let r = 0; r < 5; r++) card[r * 5 + c] = pool[r];
    }
    card[12] = "★";
    return card;
  }
  let items;
  if (mode === "simbolos") items = shuffle([...new Set(BINGO_SYMBOLS)]).slice(0, 24);
  else if (mode === "desenhos") items = shuffle(BINGO_DRAWINGS).slice(0, 24);
  else { // misto: números + símbolos + desenhos + letras
    items = shuffle([
      ...shuffle(Array.from({ length: 75 }, (_, i) => String(i + 1))).slice(0, 8),
      ...shuffle([...new Set(BINGO_SYMBOLS)]).slice(0, 6),
      ...shuffle(BINGO_DRAWINGS).slice(0, 6),
      ...shuffle("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")).slice(0, 4),
    ]);
  }
  items.splice(12, 0, "★");
  return items;
}
function bingoBallPool(mode, cards) {
  if (mode === "numeros") return shuffle(Array.from({ length: 75 }, (_, i) => String(i + 1)));
  if (mode === "simbolos") return shuffle([...new Set(BINGO_SYMBOLS)]);
  if (mode === "desenhos") return shuffle(BINGO_DRAWINGS);
  const mine = [...new Set(cards.flat().filter((x) => x !== "★"))];
  const extra = shuffle([
    ...Array.from({ length: 75 }, (_, i) => String(i + 1)),
    ...new Set(BINGO_SYMBOLS), ...BINGO_DRAWINGS,
    ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
  ].filter((x) => !mine.includes(x))).slice(0, 30);
  return shuffle([...mine, ...extra]);
}
function generateBingo(level, mode = "numeros", myCards = 1, cats = 1) {
  const cards = Array.from({ length: myCards }, () => bingoCardItems(mode));
  const catCards = Array.from({ length: cats }, () => bingoCardItems(mode));
  const goal = { mfacil: 1, facil: 1, medio: 2, dificil: 3, expert: 24 }[level];
  let balls = bingoBallPool(mode, [...cards, ...catCards]);
  if (level === "mfacil" && mode === "numeros") {
    const mine = [...new Set(cards.flat().filter((x) => x !== "★"))];
    const others = balls.filter((n) => !mine.includes(n));
    balls = [...shuffle([...mine, ...others.slice(0, 8)]), ...others.slice(8)];
  }
  return { card: cards[0], cards, catCard: catCards[0], catCards, goal, balls, mode };
}
function bingoLines(marked) {
  const lines = [];
  for (let r = 0; r < 5; r++) lines.push([0,1,2,3,4].map((c) => r * 5 + c));
  for (let c = 0; c < 5; c++) lines.push([0,1,2,3,4].map((r) => r * 5 + c));
  lines.push([0,6,12,18,24], [4,8,12,16,20]);
  return lines.filter((line) => line.every((i) => marked.has(i)));
}


/* ================= Adedonha ================= */
const ADEDONHA_TEMAS = [
    "Me sinto rica quando",
    "Faço no sigilo",
    "Pequenos desvios de caráter",
    "Não nego, nem confirmo",
    "Situações constrangedoras",
    "Personagens que eu queria ser",
    "Filmes que eu mudaria o enredo",
    "Faria com 1,5 milhão",
    "Queria que fosse pro BBB",
    "Deveria ser crime",
    "Presente ruim",
    "Motivos pra terapia",
    "Presente de amigo da onça",
    "Coisa de mãe",
    "Faltou no BBB",
    "Tem na cozinha",
    "Coisa que rico nunca fez",
    "Música que todo mundo já enjoou",
    "O que falar em um velório",
    "Coisa que todo pobre já fez",
    "Porque eu não namoro",
    "Todo pobre gosta",
    "Vergonha alheia",
    "Todo Natal tem",
    "Comidas típicas do Natal",
    "Comidas típicas de festa junina",
    "Pediria pro Papai Noel",
    "Marcas",
    "Coisa de pobre",
    "Motivos pra chorar",
    "Iria na lua de mel",
    "Deveria ser ensinado na escola",
    "Coisa de tiktoker",
    "Luxo de pobre",
    "Rico adora",
    "Tem na geladeira",
    "Se eu fosse podre de rica eu...",
    "Pequenos prazeres da vida",
    "Representa o Brasil",
    "Filmes e séries",
    "Habilidades pra pôr no currículo",
    "Gambiarras de BR",
    "Crush aleatório",
    "Celebridades",
    "Cantores/banda",
    "Chamaria pra um churrasco",
    "Cafonagens",
    "Atividades físicas",
    "Ícones",
    "Frases de mãe",
    "Acho chique",
    "Mania de rico",
    "Tem na bolsa",
    "Apelidos de casais",
    "Super poderes",
    "Alergia a",
    "Tenho medo",
    "Desculpas esfarrapadas",
    "Medos irracionais",
    "Palavras em inglês",
    "Mania de dona de casa",
    "Tem na festa junina",
    "Patrimônio brasileiro",
    "Personagens da Disney",
    "Queria agora",
    "Julgo, mas faço",
    "Fiz, mas me arrependi",
    "Coisa de infância",
    "Conquisto o crush com",
    "Tarefas que odeio",
    "Coisas flopadas",
    "Motivos para fazer barraco",
    "Todo mundo gosta, menos eu",
    "Perrengue chique",
    "Todo adolescente faz",
    "Nome",
    "CEP (país, cidade, bairro…)",
    "Animal",
    "Fruta",
    "Cor",
    "Objeto",
    "Profissão",
    "Comida",
    "Minha mãe é",
    "Minha sogra é",
    "Meu pai é",
    "Minha avó é",
    "Meu ex é",
    "Minha vizinha é",
    "Coisa que só brasileiro entende",
    "Coisa que tem na casa da vó"
];

const ADEDONHA_CONFIG = {
  mfacil:  { temas: 4, segundos: 120, letras: "ABCDEFG LMPRSTV".replace(/ /g,""), gatoTenta: 3, gatoRitmo: 13 },
  facil:   { temas: 5, segundos: 105, letras: "ABCDEFGHILMNOPRSTV", gatoTenta: 4, gatoRitmo: 10 },
  medio:   { temas: 6, segundos: 90,  letras: "ABCDEFGH IJLMNOPRSTUV".replace(/ /g,""), gatoTenta: 5, gatoRitmo: 8 },
  dificil: { temas: 7, segundos: 75,  letras: "ABCDEFGH IJLMNOPQRSTUVX".replace(/ /g,""), gatoTenta: 6, gatoRitmo: 6 },
  expert:  { temas: 8, segundos: 60,  letras: "ABCDEFGH IJLMNOPQRSTUVXZ".replace(/ /g,""), gatoTenta: 8, gatoRitmo: 4.5 },
};
const ADEDONHA_BRANCO_GATO = ["cochilou nessa", "ficou olhando pro teto…", "só fez miau?", "travou olhando a patinha", "foi beber água e esqueceu", "pensou, pensou e nada", "deu branco total", "ficou lambendo a pata"];
function adedonhaNorm(t){return (t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toUpperCase().replace(/\s+/g," ");}
const ADEDONHA_NOMES = "HEITOR MARIA JOAO PEDRO ANA LUCAS GABRIEL RAFAEL FELIPE BRUNO CARLOS FERNANDA JULIANA CAMILA LARISSA BEATRIZ GIOVANNA MIGUEL ARTHUR BERNARDO DAVI LORENZO THEO HELENA ALICE LAURA MANUELA VALENTINA SOPHIA ISABELLA HELOISA LUIZA JULIA LORENA LIVIA MARIAH DUDA ENZO GAEL RAVI NOAH SAMUEL ISAAC BENJAMIN LEVI JOAQUIM OTAVIO VICENTE EDUARDO HENRIQUE GUSTAVO MURILO PIETRO ANTONIO FRANCISCO JOSE MARCOS PAULO ANDRE RODRIGO THIAGO VINICIUS LEONARDO MATHEUS DIEGO FABIO RENATO ALEXANDRE RICARDO EDUARDA LETICIA AMANDA BRUNA JESSICA PATRICIA ALINE VANESSA TATIANE PRISCILA DANIELA CRISTIANE FERNANDO MARCELO ROBERTO SERGIO ALAN CAIO IGOR YURI OTTO HUGO ENRICO CHICO CAETANO GIL RITA ANITTA IVETE CLAUDIA XUXA ZECA JORGE QUINCAS ULISSES XAVIER ZELIA".split(" ");
const ADEDONHA_ANIMAIS = "PIOLHO PULGA CACHORRO GATO CAVALO VACA PORCO GALINHA PATO PEIXE COBRA ARANHA FORMIGA MOSCA MOSQUITO BARATA RATO LEAO TIGRE ELEFANTE GIRAFA MACACO URSO LOBO RAPOSA COELHO TARTARUGA SAPO PASSARO BORBOLETA ABELHA CARAMUJO MINHOCA LAGARTO JACARE BALEIA TUBARAO POLVO CARANGUEJO PINGUIM CORUJA AGUIA POMBO PERU OVELHA CABRA BURRO ZEBRA HIPOPOTAMO RINOCERONTE PANDA KOALA CANGURU ARARA DONINHA IGUANA NARVAL ONCA QUATI URSO XEXEU ZEBRA JAGUATIRICA JABUTI URUBU".split(" ");
const ADEDONHA_COMUNS = "COCA CASA CARRO CACHORRO GATO COMIDA CAFE CERVEJA CHOCOLATE PAO PIZZA BANANA MACA AGUA LEITE QUEIJO BOLO MESA CADEIRA PORTA JANELA LIVRO CELULAR ROUPA SAPATO BOLA FLOR ARVORE SOL LUA MAR RIO MONTANHA PRAIA ESCOLA TRABALHO DINHEIRO AMOR FELICIDADE HISTORIA COISA GENTE TEMPO DIA NOITE".split(" ");
const ADEDONHA_TRES = "OVO UVA MEL SAL CHA PAO MAE PAI CEU MAR SOL LUA RIO RUA GAS GEL COR PE MAO TIA TIO CAO BOI REI LEI MES ANO DIA LUZ PAZ VOZ MEL FIO SUL".split(" ");
const ADEDONHA_MARCAS = ["ADIDAS","APPLE","AVON","BRAHMA","COCA-COLA","DOVE","FIAT","FORD","GUCCI","HAVAIANAS","IPHONE","JOHNSON","KIBON","LEGO","MCDONALD","NATURA","NESTLE","NIKE","O BOTICARIO","PUMA","QUAKER","RENNER","SAMSUNG","TRAMONTINA","UNILEVER","VIVO","XIAOMI","ZARA","JEEP","UBER","NETFLIX","DISNEY","SHEIN","SHOPEE"];
const ADEDONHA_INGLES = "APPLE BOOK CAT DOG EGG FISH GIRL HOUSE ICE JUICE KING LOVE MOON NIGHT ORANGE PINK QUEEN RAIN SUN TREE UMBRELLA VOICE WATER XMAS YELLOW ZOO HAPPY HELLO HOME STAR FRIEND FAMILY MUSIC SCHOOL TIME WORLD LIFE HAND DAY MAN WOMAN CHILD PEOPLE WAY YEAR WORK WEEK CASE POINT GOVERNMENT COMPANY SYSTEM PROGRAM QUESTION NIGHT PLAY".split(" ");
const ADEDONHA_LUGARES = ["ARGENTINA","BRASIL","COPACABANA","DINAMARCA","ESPANHA","FRANCA","GRECIA","HOLANDA","ITALIA","LISBOA","MEXICO","NORUEGA","OSASCO","PARIS","PARAGUAI","PINHEIROS","RIO DE JANEIRO","SAO PAULO","TOQUIO","VENEZA","AVENIDA PAULISTA","JAPAO","QUITO","URUGUAI","XANGAI","ZURIQUE","CHILE","PERU","PORTUGAL","ALEMANHA","BAHIA","CEARA","GOIAS","MARANHAO","PARANA","SERGIPE","TOCANTINS","VITORIA","FORTALEZA","MANAUS","NATAL","RECIFE","SALVADOR","BELEM","CURITIBA","FLORIANOPOLIS","UBERLANDIA","JUIZ DE FORA","NOVA IGUACU","MESQUITA","DUQUE DE CAXIAS","NITEROI","SANTOS","CAMPINAS","LONDRINA","TERESINA","ARACAJU","MACEIO","JOAO PESSOA","PORTO ALEGRE","BELO HORIZONTE","BRASILIA","GOIANIA","CUIABA","PALMAS","BOA VISTA","MACAPA","RIO BRANCO","PORTO VELHO","SAO LUIS","CAMPO GRANDE"];
const ADEDONHA_PERSONAGENS = ["HELLO KITTY","HOMEM-ARANHA","HULK","HARRY POTTER","HERMIONE","ALADIM","ARIEL","BELA","BRANCA DE NEVE","CINDERELA","DUMBO","ELSA","FIONA","GATO DE BOTAS","JASMINE","LILO","MICKEY","MINNIE","MOANA","MULAN","NEMO","OLAF","PATO DONALD","PETER PAN","PINOCCHIO","RAPUNZEL","SHREK","SIMBA","SNOOPY","STITCH","TARZAN","URSINHO POOH","VAIANA","WOODY","X-MEN","ZORRO","BATMAN","SUPERMAN","MULHER-MARAVILHA","FLASH","AQUAMAN","CORINGA","CHARADA","QUICO","CHAVES","CHIQUINHA","TURMA DA MONICA","MONICA","CEBOLINHA","CASCAO","MAGALI","JIMINY","PASCAL"];
function palavraReal(w){
  if (w.length===1) return "AEO".includes(w);
  if (w.length===2) return /^(DE|DA|DO|EM|NO|NA|AO|AS|OS|UM|EU|ME|TE|SE|JA|SO|PA|VO|PE|MAO)$/.test(w) || /[AEIOU]/.test(w);
  if (!/[AEIOU]/.test(w)) return false;
  if (/(.)\1\1/.test(w)) return false;
  if (/[^AEIOU]{4,}/.test(w)) return false;
  if (/(QWERT|ASDF|ZXCV|QWER|ASDFG)/.test(w)) return false;
  return true;
}
function adedonhaValida(resposta, letter, tema){
  const r=adedonhaNorm(resposta), t=adedonhaNorm(tema);
  if (r.length<3 || r[0]!==letter) return false;
  const palavras=r.split(/[\s-]+/).filter(Boolean);
  if (!palavras.every(palavraReal)) return false;
  if (palavras.length===1 && r.length===3 && !ADEDONHA_TRES.includes(r)) return false;
  const primeira=palavras[0];
  const ehNome=ADEDONHA_NOMES.includes(primeira);
  const ehAnimal=ADEDONHA_ANIMAIS.includes(primeira);
  if (ehAnimal && t!=="ANIMAL" && !/PERSONAGEN/.test(t)) return false;
  const ehComum=ADEDONHA_COMUNS.includes(r);
  // temas concretos de objeto/coisa em lugar
  if (/^(TEM N[AO]|COISA QUE TEM|OBJETO)/.test(t)){
    if (ehNome||ehAnimal) return false;
    if (/^(HISTORIA|AMOR|FELICIDADE|SAUDADE|VERGONHA|MEDO|ALEGRIA|TRISTEZA|HOJE|ONTEM)/.test(r)) return false;
    if (palavras.length>3) return false;
    return true;
  }
  if (t==="ANIMAL") return ehAnimal || /(INHO|INHA|AO|EIRO|EIRA|INHO)$/.test(r) && palavras.length===1 && r.length>=5;
  if (t==="NOME") return palavras.length<=2 && !ehComum && !ehAnimal;
  if (t.startsWith("CEP")) return ADEDONHA_LUGARES.includes(r);
  if (t==="PROFISSAO"){
    if (ehNome) return false;
    return palavras.length<=3 && /(DORA|DOR|EIRA|EIRO|ISTA|OLOGA|OLOGO|ARIA|ARIO|ENTE|ANTE|ICA|ICO|ORA|OR|EFE|UIZA|UIZ|ATRIZ|TOR|TRIZ|ISTA|NTE)$/.test(palavras[palavras.length-1]) || ["MEDICA","MEDICO","LIVRARIA","OURIVES","GARCONETE","JUIZA","ATRIZ","CANTORA","CANTOR"].includes(r);
  }
  if (t==="MARCAS") return ADEDONHA_MARCAS.includes(r);
  if (t==="PALAVRAS EM INGLES") return ADEDONHA_INGLES.includes(r);
  if (/PERSONAGEN/.test(t)) return ADEDONHA_PERSONAGENS.includes(r) || (palavras.length>=2 && !ehComum);
  if (/(MUSICA|FILME)/.test(t)){
    if (ehComum) return false;
    if (palavras.length>=2) return true;
    return ["EVA","ANA JULIA","FAROESTE","GAROTA","HEROI","ILUSAO","LUA","MARIA","NOITE","OLHOS","PRAIA","QUERO","ROSA","SAUDADE","TEMPO","VIDA"].includes(r) && r.length>=4;
  }
  if (/(CANTOR|CELEBRIDADE|ICONES)/.test(t)) return !ehComum && (ehNome || palavras.length>=2);
  if (t==="FRUTA"||t==="COR"||t==="COMIDA"){
    if (ehNome||ehAnimal) return false;
    return true;
  }
  // temas subjetivos/engraçados: frase absurda que combina vale; palavra inventada não
  if (palavras.length===1 && r.length<4 && !ADEDONHA_TRES.includes(r)) return false;
  return true;
}
function adedonhaMotivo(resposta, letter, tema){
  const bruto=(resposta||"").trim(), r=adedonhaNorm(resposta), t=adedonhaNorm(tema);
  if (!bruto) return "em branco";
  if (r.length<3) return "curtinha demais";
  if (r[0]!==letter) return `não começa com ${letter}`;
  if (!/[AEIOU]/.test(r)) return "sem vogal — palavra inventada?";
  if (!r.includes(" ") && r.length===3 && !ADEDONHA_TRES.includes(r)) return "isso não é palavra de verdade";
  if (adedonhaValida(resposta,letter,tema)) return "";
  if (/^(TEM N[AO]|OBJETO)/.test(t) && ADEDONHA_NOMES.includes(r.split(" ")[0])) return "nome de pessoa não é coisa daí";
  if (t!=="ANIMAL" && ADEDONHA_ANIMAIS.includes(r.split(" ")[0])) return "animal só vale no tema Animal";
  if (t==="MARCAS") return "marca inventada não vale";
  if (t.startsWith("CEP")) return "isso não é país, cidade nem bairro";
  if (t==="PALAVRAS EM INGLES") return "isso não é inglês";
  return "não combina com o tema";
}
const ADEDONHA_GATO_FRASES = {"A": ["Acordar cedo no domingo", "Arroz com feijão da vó", "Abraço apertado", "Amigo que some no rolê", "Atrasar e culpar o trânsito", "Ar condicionado no talo", "Açaí com leite ninho", "Aniversário surpresa"], "B": ["Banho de chuva", "Bolo de cenoura com chocolate", "Brigar pelo controle da TV", "Beijo na testa", "Bolsa cheia de tranqueira", "Bater o dedinho na quina", "Brigadeiro de colher", "Barulho de obra às 7h"], "C": ["Café passado na hora", "Churrasco de domingo", "Chorar vendo filme", "Celular descarregando na rua", "Comer pizza fria de manhã", "Cantar no chuveiro", "Conta que chegou mais cara", "Cochilo depois do almoço"], "D": ["Dormir até tarde", "Dançar sem saber a letra", "Dinheiro achado no bolso", "Dar risada na hora errada", "Doce de leite na colher", "Despertador tocando de novo", "Dieta que começa segunda", "Dente doendo no feriado"], "E": ["Esquecer o guarda-chuva", "Espelho do elevador", "Estudar na véspera da prova", "Escondidinho de carne seca", "Elogio inesperado", "Esperar o ônibus lotado", "Escova de dentes velha", "Enjoar da mesma música"], "F": ["Festa junina da escola", "Feijoada de sábado", "Falar sozinha em casa", "Fila do banco", "Farofa crocante", "Foto tremida do rolê", "Friozinho com cobertor", "Fofoca contada pela metade"], "G": ["Gato dormindo no meu lugar", "Goiabada com queijo", "Guardar pote de sorvete com feijão", "Gastar o salário no pix", "Gritar gol do vizinho", "Geladeira vazia no domingo", "Gente que mastiga alto", "Guardar roupa pra ocasião especial"], "H": ["Hoje eu começo a academia", "História contada três vezes", "Hambúrguer com batata frita", "Hora extra não paga", "Hoje não, obrigada", "Hálito de alho no almoço", "Hoje eu mereço um docinho", "Humor de segunda-feira"], "I": ["Ir ao mercado com fome", "Iogurte vencido na geladeira", "Internet caindo no final do filme", "Ignorar a notificação", "Ir de pijama até a padaria", "Inventar desculpa pra faltar", "Irmão que pega minha roupa", "Ilusão de que vou economizar"], "L": ["Lasanha de domingo", "Lavar louça ouvindo música", "Ligar pra mãe do nada", "Limão na caipirinha", "Ler a mensagem e esquecer de responder", "Lanche da tarde caprichado", "Luz acesa esquecida", "Lembrar de vergonha antiga no banho"], "M": ["Miojo de madrugada", "Mãe chamando pelo nome completo", "Música grudada na cabeça", "Mandar áudio de cinco minutos", "Mesa posta pra visita", "Medo de barata voadora", "Manhã de sábado sem despertador", "Morder a língua comendo"], "N": ["Nunca mais eu bebo", "Namorar o travesseiro", "Não sei, só sei que foi assim", "Nuvem com formato de bicho", "Ninguém me chama pro rolê", "Nova temporada da série favorita", "Não aguento mais esse calor", "Nostalgia de desenho antigo"], "O": ["Ovo frito com arroz", "Ouvir a mesma história da tia", "Orelha quente de vergonha", "Olhar a geladeira sem fome", "Odeio acordar com barulho", "Oferta imperdível que era cilada", "Ovo de páscoa escondido", "Ouvir meu nome na rua"], "P": ["Pão de queijo quentinho", "Pedir desculpa sem ter culpa", "Praia no feriado lotada", "Pipoca com manteiga", "Pisar descalça no chão gelado", "Prometer que vou dormir cedo", "Parente perguntando do namoro", "Pizza de ontem no café da manhã"], "R": ["Rir até a barriga doer", "Roupa nova pra ficar em casa", "Reclamar do calor e do frio", "Remédio amargo", "Responder tudo bem querendo chorar", "Risoto de camarão", "Roubar batata frita do prato alheio", "Relógio despertando no sonho"], "S": ["Sorvete derretendo na mão", "Sexta-feira finalmente", "Saudade de comida da vó", "Sair sem guarda-chuva e chover", "Segredo contado pra todo mundo", "Sopa no friozinho", "Soneca de vinte minutos que vira três horas", "Sair de casa e voltar pra conferir a porta"], "T": ["Tapioca com queijo coalho", "Tropeçar na frente de todo mundo", "Tomar banho e esquecer a toalha", "Tia perguntando quando casa", "Trabalhar no feriado", "Torta de limão azedinha", "Tentar não rir na hora séria", "Telefone tocando e eu fingindo que não vi"], "V": ["Viajar sem roteiro", "Vergonha de cair na rua", "Vontade de doce depois do almoço", "Vizinho ouvindo música alta", "Vestir a roupa do avesso", "Viver de delivery na sexta", "Volta por cima depois do fora", "Vinho barato com as amigas"]};
const ADEDONHA_GATO_CLASSICOS = {"Nome": {"A": "Ana", "B": "Beatriz", "C": "Clara", "D": "Daniela", "E": "Eduarda", "F": "Fernanda", "G": "Gabriela", "H": "Helena", "I": "Isabela", "L": "Larissa", "M": "Mariah", "N": "Natália", "O": "Olívia", "P": "Patrícia", "R": "Rafaela", "S": "Sophia", "T": "Thais", "V": "Valentina"}, "Animal": {"A": "Arara", "B": "Baleia", "C": "Cachorro", "D": "Doninha", "E": "Elefante", "F": "Formiga", "G": "Gato", "H": "Hipopótamo", "I": "Iguana", "L": "Leão", "M": "Macaco", "N": "Narval", "O": "Onça", "P": "Pato", "R": "Raposa", "S": "Sapo", "T": "Tartaruga", "V": "Vaca"}, "Fruta": {"A": "Abacaxi", "B": "Banana", "C": "Caju", "D": "Damasco", "E": "Embaúba", "F": "Figo", "G": "Goiaba", "H": "Hortelã", "I": "Ingá", "L": "Laranja", "M": "Manga", "N": "Nectarina", "O": "Oiti", "P": "Pera", "R": "Romã", "S": "Siriguela", "T": "Tangerina", "V": "Vergamota"}, "Cor": {"A": "Azul", "B": "Branco", "C": "Cinza", "D": "Dourado", "E": "Esmeralda", "F": "Ferrugem", "G": "Grafite", "H": "Hortelã", "I": "Índigo", "L": "Lilás", "M": "Marrom", "N": "Negro", "O": "Ocre", "P": "Preto", "R": "Rosa", "S": "Salmão", "T": "Turquesa", "V": "Verde"}, "CEP (país, cidade, bairro…)": {"A": "Argentina", "B": "Brasil", "C": "Copacabana", "D": "Dinamarca", "E": "Espanha", "F": "França", "G": "Grécia", "H": "Holanda", "I": "Itália", "L": "Lisboa", "M": "México", "N": "Noruega", "O": "Osasco", "P": "Paris", "R": "Rio de Janeiro", "S": "São Paulo", "T": "Tóquio", "V": "Veneza"}, "Objeto": {"A": "Abajur", "B": "Bolsa", "C": "Celular", "D": "Dado", "E": "Espelho", "F": "Fogão", "G": "Geladeira", "H": "Helicóptero de brinquedo", "I": "Impressora", "L": "Livro", "M": "Mesa", "N": "Notebook", "O": "Óculos", "P": "Panela", "R": "Relógio", "S": "Sofá", "T": "Televisão", "V": "Violão"}, "Profissão": {"A": "Advogada", "B": "Bombeira", "C": "Cozinheira", "D": "Dentista", "E": "Engenheira", "F": "Farmacêutica", "G": "Garçonete", "H": "Historiadora", "I": "Ilustradora", "L": "Livraria", "M": "Médica", "N": "Nutricionista", "O": "Ourives", "P": "Professora", "R": "Repórter", "S": "Soldadora", "T": "Tradutora", "V": "Veterinária"}, "Comida": {"A": "Arroz carreteiro", "B": "Brigadeiro", "C": "Coxinha", "D": "Doce de leite", "E": "Escondidinho", "F": "Feijoada", "G": "Galinhada", "H": "Hambúrguer", "I": "Iogurte", "L": "Lasanha", "M": "Miojo", "N": "Nhoque", "O": "Omelete", "P": "Pizza", "R": "Risoto", "S": "Sopa", "T": "Tapioca", "V": "Vatapá"}};

Object.assign(ADEDONHA_GATO_FRASES, {
  J:["Jogar conversa fora","Janta de domingo na vó","Jogar o lixo fora","Jeito de pedir desculpa","Janela aberta no calor","Jogar truco com os amigos","Jantar miojo de novo","Jogar a toalha"],
  Q:["Querer doce depois do almoço","Quase cair na rua","Querer dormir mais cinco minutos","Queijo derretido no pão","Querer sumir da festa","Quase chorar de rir","Querer repetir o prato","Quebrar o copo da vó"],
  U:["Um abraço apertado","Um docinho depois do almoço","Um cochilo no sofá","Uma fofoca bem contada","Um banho demorado","Uma desculpa esfarrapada","Um pix inesperado","Uma vergonha antiga lembrada no banho"],
  X:["Xingar o trânsito baixinho","Xícara de café quentinho","Xeretar a geladeira de madrugada","Xampu no olho no banho","Xingar a impressora","Xícara quebrada da vó","Xeretar o celular alheio","Xingar o despertador"],
  Z:["Zerar a série num fim de semana","Zombar do próprio tombo","Zangar e depois pedir desculpa","Zumbido de mosquito de madrugada","Zerar a geladeira no domingo","Zombar da dieta na segunda","Zangar com o Wi-Fi caindo","Zerar o saldo no pix"],
});
const ADEDONHA_OBJETOS = {A:"Abajur",B:"Bolsa",C:"Celular",D:"Dado",E:"Espelho",F:"Fogão",G:"Geladeira",H:"Hidratante",I:"Impressora",J:"Jarra",L:"Livro",M:"Mesa",N:"Notebook",O:"Óculos",P:"Panela",Q:"Quadro",R:"Relógio",S:"Sofá",T:"Televisão",U:"Umidificador",V:"Violão",X:"Xícara",Z:"Zíper"};
const ADEDONHA_COZINHA = {A:"Azeite",B:"Bule",C:"Colher",D:"Descascador",E:"Escorredor",F:"Frigideira",G:"Garfo",H:"Hortelã",I:"Isqueiro",J:"Jarra",L:"Liquidificador",M:"Manteiga",N:"Noz-moscada",O:"Óleo",P:"Panela",Q:"Queijo ralado",R:"Ralador",S:"Sal",T:"Tábua de corte",U:"Utensílio de silicone",V:"Vinagre",X:"Xícara",Z:"Zester"};
const ADEDONHA_BOLSA = {A:"Agenda",B:"Batom",C:"Carteira",D:"Documento",E:"Espelho",F:"Fone de ouvido",G:"Guarda-chuva",H:"Hidratante labial",I:"Identidade",J:"Jaqueta dobrada",L:"Lenço",M:"Moeda",N:"Necessaire",O:"Óculos de sol",P:"Perfume",Q:"Quadro de remédios",R:"Recibo",S:"Sombrinha",T:"Telefone",U:"Umidificador portátil",V:"Vale-transporte",X:"Xuxinha de cabelo",Z:"Zíper reserva"};
const ADEDONHA_GELADEIRA = {A:"Alface",B:"Bolo",C:"Cenoura",D:"Doce de leite",E:"Espinafre",F:"Frango",G:"Goiabada",H:"Hortelã",I:"Iogurte",J:"Jiló",L:"Leite",M:"Manteiga",N:"Nata",O:"Ovo",P:"Presunto",Q:"Queijo",R:"Requeijão",S:"Suco",T:"Tomate",U:"Uva",V:"Verdura",X:"Xarope",Z:"Zucchini"};
function adedonhaBanco(tema, letter){
  const t=adedonhaNorm(tema);
  const classico=(ADEDONHA_GATO_CLASSICOS[tema]||{})[letter];
  if (classico) return classico;
  if (t==="TEM NA COZINHA") return ADEDONHA_COZINHA[letter]||"";
  if (t==="TEM NA BOLSA") return ADEDONHA_BOLSA[letter]||"";
  if (t==="TEM NA GELADEIRA") return ADEDONHA_GELADEIRA[letter]||"";
  if (/^(TEM N[AO]|COISA QUE TEM|OBJETO)/.test(t)) return ADEDONHA_OBJETOS[letter]||"";
  if (t==="MARCAS"){ const m=ADEDONHA_MARCAS.find(x=>adedonhaNorm(x)[0]===letter); return m?m.charAt(0)+m.slice(1).toLowerCase():""; }
  if (t==="PALAVRAS EM INGLES"){ const m=ADEDONHA_INGLES.find(x=>x[0]===letter); return m?m.charAt(0)+m.slice(1).toLowerCase():""; }
  if (t.startsWith("CEP")){ const m=ADEDONHA_LUGARES.find(x=>x[0]===letter); return m?m.charAt(0)+m.slice(1).toLowerCase():""; }
  if (/PERSONAGEN/.test(t)){ const m=ADEDONHA_PERSONAGENS.find(x=>adedonhaNorm(x)[0]===letter); return m||""; }
  if (/(MUSICA)/.test(t)) return ({A:"Amor de verdade",B:"Banho de chuva",C:"Céu azul",D:"Dança da solidão",E:"Evidências",F:"Faroeste caboclo",G:"Garota de Ipanema",H:"Hoje eu quero sair só",I:"Ilusão à toa",J:"Janta",L:"Luar do sertão",M:"Maria Maria",N:"Noite do prazer",O:"Olhos nos olhos",P:"Parado no bailão",Q:"Quero te encontrar",R:"Rosa",S:"Saudade da Bahia",T:"Trem das onze",U:"Um dia de domingo",V:"Vou de táxi",X:"Xote das meninas",Z:"Zé do caroço"})[letter]||"";
  if (/(FILME)/.test(t)) return ({A:"Auto da compadecida",B:"Bacurau",C:"Central do Brasil",D:"Divertida mente",E:"Encanto",F:"Frozen",G:"Gente grande",H:"Harry Potter",I:"Interestelar",J:"Jumanji",L:"Lilo e Stitch",M:"Moana",N:"Nemo",O:"O rei leão",P:"Procurando Nemo",Q:"Quatro casamentos e um funeral",R:"Ratatouille",S:"Shrek",T:"Titanic",U:"Up altas aventuras",V:"Vida de inseto",X:"X-Men",Z:"Zootopia"})[letter]||"";
  return "";
}

const ADEDONHA_TEMA_PALAVRAS = [
 [/\bRICA\b|\bRICO\b|MILHAO|LUXO|CHIQUE/, "DINHEIRO SALARIO PIX AR CONDICIONADO VIAGEM HOTEL ROUPA NOVA MESA POSTA ACAI"],
 [/SIGILO|ESCONDID|NEGO/, "SEGREDO FOFOCA CELULAR MENSAGEM AUDIO LER ESQUECER FINGIR"],
 [/DESVIO|CRIME|JULGO|ARREPENDI|FLOPAD/, "MENTIR FURAR FILA ATRASAR CULPAR ESQUECER FINGIR ROUBAR BATATA"],
 [/CONSTRANGEDOR|VERGONHA|PERRengue/i, "VERGONHA CAIR TROPECAR ORELHA QUENTE FALAR SOZINHA FOTO TREMIDA"],
 [/BBB|CHURRASCO|CRUSH|NAMORO|CASAL/, "NAMORO PAR ROLÊ ROLE FESTA BEIJO ABRACO AMIGO"],
 [/PRESENTE|AMIGO DA ONCA/, "PRESENTE MEIA CANECA LIVRO REPETIDO"],
 [/\bMAE\b|VIZINHA|SOGRA|\bPAI\b|\bAVO\b|\bEX\b/, "MAE TIA VIZINHO FAMILIA HISTORIA"],
 [/TERAPIA|CHORAR|MEDO|ALERGIA|IRRACIONAIS/, "CHORAR MEDO BARATA ANSIEDADE TRISTEZA VERGONHA"],
 [/VELORIO/, "SENTIMENTOS ABRACO SILENCIO"],
 [/POBRE|GAMBIARRA|BRASILEIRO|BRASIL/, "MIOJO PIX ONIBUS FILA FEIRA POTE SORVETE FEIJAO"],
 [/NATAL|PAPAI NOEL/, "NATAL PRESENTE CEIA FAMILIA PERU"],
 [/ESCOLA|CURRICULO|HABILIDADE/, "ESTUDAR PROVA LIVRO LER ESCREVER"],
 [/TIKTOKER|ADOLESCENTE/, "CELULAR INTERNET FOTO VIDEO DANCAR"],
 [/GELADEIRA|COZINHA|BOLSA|CASA DA VO/, "GELADEIRA COMIDA BOLO CAFE"],
 [/PRAZER|QUERIA AGORA|SONHO/, "DOCE COCHILO BANHO ABRACO CAFE BOLO SORVETE"],
 [/SUPER PODER/, "VOAR INVISIVEL TELETRANSPORTE"],
 [/DESCULPA|FALTAR/, "ATRASAR TRANSITO DESPERTADOR DOENTE"],
 [/FESTA JUNINA/, "FESTA JUNINA PAMONHA FOGUEIRA QUADRILHA"],
 [/INFANCIA/, "DESENHO BRINCAR ESCOLA DOCE"],
 [/TAREFA|ODEIO/, "LOUCA LAVAR FILA TRABALHO ACORDAR"],
 [/BARraco/i, "BRIGAR GRITAR VIZINHO"],
 [/TODO MUNDO GOSTA|ENJOOU/, "MUSICA FILME SERIE"],
 [/CAFON/, "ROUPA MUSICA FESTA"],
 [/ATIVIDADE FISICA/, "CORRER ACADEMIA DANCAR NADAR"],
 [/FRASE/, "MAE FALAR DIZER"],
 [/MANIA/, "GUARDAR CONFERIR LAVAR ORGANIZAR"],
];
function adedonhaCombinaTema(frase, tema){
  const f=adedonhaNorm(frase), t=adedonhaNorm(tema);
  if (/^(MINHA|MEU) .* E$/.test(t) || /ALERGIA|COMIDAS|TODO NATAL|FESTA JUNINA TEM|TEM NA FESTA/.test(t)) return false;
  for (const [re, palavras] of ADEDONHA_TEMA_PALAVRAS){
    if (re.test(t)) return palavras.split(" ").some(p=>new RegExp("(^| )"+adedonhaNorm(p)+"( |$)").test(f));
  }
  return false; // sem certeza de que combina, o gatinho deixa em branco
}
function adedonhaRespostaBanco(tema, letter, usadas){
  const usadasNorm=new Set((usadas||[]).map(adedonhaNorm));
  const direta=adedonhaBanco(tema,letter);
  if (direta && adedonhaValida(direta,letter,tema) && !usadasNorm.has(adedonhaNorm(direta))) return direta;
  const frases=shuffle([...(ADEDONHA_GATO_FRASES[letter]||[])]);
  for (const f of frases){ if (adedonhaValida(f,letter,tema) && adedonhaCombinaTema(f,tema) && !usadasNorm.has(adedonhaNorm(f))) return f; }
  return direta && adedonhaValida(direta,letter,tema) ? direta : "";
}
function adedonhaGatoPlano(data, level, competitivo){
  const cfg=ADEDONHA_CONFIG[level]; const total=data.temas.length;
  const tenta=competitivo?total:Math.min(cfg.gatoTenta,total);
  const ordem=shuffle(data.temas.map((_,i)=>i)).slice(0,tenta);
  const usadas=[]; const respostas={};
  for (const ix of ordem){ const r=adedonhaRespostaBanco(data.temas[ix],data.letter,usadas); respostas[ix]=r; if(r) usadas.push(r); }
  return {ordem,respostas,tenta};
}
function adedonhaGatoRespostas(data, level, competitivo, respondidos, plano){
  const cfg=ADEDONHA_CONFIG[level];
  const total=data.temas.length;
  const tenta=competitivo?total:Math.min(cfg.gatoTenta,total);
  const p=plano||adedonhaGatoPlano(data,level,competitivo);
  const limite=respondidos==null?p.tenta:Math.min(respondidos,p.tenta);
  const respondidosSet=new Set(p.ordem.slice(0,limite));
  return data.temas.map((tema,ix)=>respondidosSet.has(ix)?(p.respostas[ix]||""):"");
}
function adedonhaPontuar(respostas, gato, letter, temas, dicas){
  const vistos=new Set(); let voce=0, gatinho=0;
  const linhas=temas.map((tema,ix)=>{
    const resp=respostas[ix]||"", g=gato[ix]||"";
    let motivo=adedonhaMotivo(resp,letter,tema);
    const chave=adedonhaNorm(resp);
    if (!motivo && vistos.has(chave)) motivo="resposta repetida";
    if (!motivo) vistos.add(chave);
    const gatoMotivo=g?adedonhaMotivo(g,letter,tema):"em branco";
    const igual=!motivo && !gatoMotivo && chave===adedonhaNorm(g);
    const comDica=!!(dicas&&dicas[ix]);
    const ptsVoce=motivo?0:(igual||comDica?5:10);
    const ptsGato=gatoMotivo?0:(igual?5:10);
    voce+=ptsVoce; gatinho+=ptsGato;
    return {tema,resposta:resp,motivo,ptsVoce,gato:g,gatoMotivo,ptsGato,igual,comDica};
  });
  return {linhas,voce,gatinho,venceu:voce>=gatinho};
}
function generateAdedonha(level){
  const cfg=ADEDONHA_CONFIG[level]||ADEDONHA_CONFIG.facil;
  const letter=choiceFresh("adedonha-letra", cfg.letras.split(""));
  const temas=shuffle(ADEDONHA_TEMAS).slice(0,cfg.temas);
  return {letter,temas,seconds:cfg.segundos};
}
/* exporta a lógica pura para testes em Node */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { CROSS_BANK, SEARCH_THEMES, CRYPTO_PHRASES, generateCrossGrid, numberSlots,
    slotCells, generateWordSearch, generateNumerex, slotsFromPattern, generateSudoku,
    sudokuSolutions, sudokuValidComplete, generateCrypto, mastermindScore, generateSenha, stripAccents,
    generateForca, generateAdivinha, scoreGuess, guessBank, generateEscada, escadaPath, generateBingo, bingoLines, generateAdedonha, adedonhaValida, adedonhaMotivo, adedonhaPontuar, adedonhaRespostaBanco, adedonhaGatoRespostas, adedonhaGatoPlano, ADEDONHA_TEMAS, ADEDONHA_CONFIG };
}

/* ================= progresso salvo no aparelho ================= */
const STORE_KEY = "gatexProgressoV1";
let progress = {};
function emptyProgress() {
  const p = {};
  for (const g of Object.keys(GAMES)) { p[g] = {}; for (const l of LEVELS) p[g][l] = { wins: 0, best: null }; }
  return p;
}
function mergeProgress(a, b) {
  const out = emptyProgress();
  for (const src of [a, b]) {
    if (!src) continue;
    for (const g of Object.keys(out)) for (const l of LEVELS) {
      const s = src[g] && src[g][l]; if (!s) continue;
      out[g][l].wins = Math.max(out[g][l].wins, s.wins | 0);
      if (s.best != null) out[g][l].best = out[g][l].best == null ? s.best : Math.min(out[g][l].best, s.best);
    }
  }
  return out;
}
function idbBackup(save) {
  try {
    const req = indexedDB.open("gatex", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("kv");
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction("kv", save ? "readwrite" : "readonly");
      const store = tx.objectStore("kv");
      if (save) store.put(JSON.stringify(progress), "progresso");
      else {
        const get = store.get("progresso");
        get.onsuccess = () => {
          try {
            const fromIdb = get.result ? JSON.parse(get.result) : null;
            const before = JSON.stringify(progress);
            progress = mergeProgress(progress, fromIdb);
            if (JSON.stringify(progress) !== before) { saveProgress(); renderHome(); }
          } catch (e) { /* reserva é opcional */ }
        };
      }
      tx.oncomplete = () => db.close();
    };
  } catch (e) { /* sem IndexedDB, segue só com localStorage */ }
}
function loadProgress() {
  let local = null;
  try { local = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch (e) { local = null; }
  progress = mergeProgress(local, null);
  idbBackup(false);
}
function saveProgress() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) { /* modo privado etc. */ }
  idbBackup(true);
}
function recordWin(game, level, seconds) {
  const slot = progress[game][level];
  slot.wins += 1;
  const isBest = slot.best == null || seconds < slot.best;
  if (isBest) slot.best = seconds;
  saveProgress();
  return isBest;
}

/* ================= catálogo de jogos ================= */
const GAMES = {
  cruzada:   { icon: "✎", name: "Palavra Cruzada", page: 4, color: "#8b6fd8",
               tagline: "Dicas fofinhas para preencher a grade",
               howto: "Toque numa casinha, leia a dica e toque nas letras. Toque de novo na mesma casinha para mudar a direção (→ ou ↓)." },
  caca:      { icon: "⌕", name: "Caça-Palavras", page: 8, color: "#d96b97",
               tagline: "Palavras escondidas em temas gostosos",
               howto: "Toque na primeira letra da palavra e depois na última. Vale na horizontal, vertical e — nos níveis maiores — na diagonal e de trás para frente!" },
  numerex:   { icon: "#", name: "Numerex", page: 12, color: "#5aa9e6",
               tagline: "Números que se encaixam cruzando a grade",
               howto: "Toque numa fileira da grade (toque de novo para virar a direção) e depois toque no número da lista para encaixar. Cada número é usado uma única vez." },
  letrex:    { icon: "Aa", name: "Letrex", page: 16, color: "#2ea89f",
               tagline: "Palavras que se cruzam na grade",
               howto: "Toque numa fileira da grade (toque de novo para virar a direção) e depois toque na palavra da lista para encaixar. As letras que se cruzam precisam combinar!" },
  sudoku:    { icon: "▦", name: "Sudoku", page: 20, color: "#6b4fa1",
               tagline: "Nove números, nenhum repetido",
               howto: "Toque numa casinha e depois no número. Use o modo ✎ Notas para anotar candidatos pequenininhos." },
  cripto:    { icon: "☾", name: "Criptograma", page: 24, color: "#7c6bd9",
               tagline: "Cada número esconde uma letra",
               howto: "Toque numa casinha e depois na letra do teclado. Todas as casinhas com o mesmo número ganham a mesma letra!" },
  senha:     { icon: "★", name: "Senha Secreta", page: 28, color: "#d99a26",
               tagline: "Adivinhe o código de símbolos ou números",
               howto: "Monte sua sequência tocando nos símbolos (ou números, no outro modo) e aperte Enviar. ★ = item certo no lugar certo; ☆ = item certo no lugar errado." },
  forca:     { icon: "⚑", name: "Forca", page: 32, color: "#c2517a",
               tagline: "Adivinhe a palavra antes do gatinho se pendurar",
               howto: "Toque nas letras para revelar a palavra escondida. Cada letra errada desenha um pedacinho do gatinho — são 6 erros até ele ficar pendurado!" },
  adivinha:  { icon: "?", name: "Adivinha a Palavra", page: 36, color: "#7c3aed",
               tagline: "De 3 a 7 letras: roxo é o lugar certinho",
               howto: "Digite uma palavra e aperte Enviar. Roxo = letra certa no lugar certo. Lilás = a letra existe, mas está no lugar errado. Cinza = não tem essa letra. Você tem 6 tentativas!" },
  escada:    { icon: "↗", name: "Escada de Palavras", page: 40, color: "#2f9e6e",
               tagline: "Troque uma letra por vez até chegar lá",
               howto: "Comece na primeira palavra e chegue na palavra-alvo trocando só uma letra por vez — cada degrau precisa ser uma palavra de verdade. Ex.: GATO → PATO → RATO." },
  bingo:     { icon: "●", name: "Bingo", page: 44, color: "#e05a8a",
               tagline: "Corrida de bingo contra o gatinho",
               howto: "Corrida contra os gatinhos! Escolha o modo (números, símbolos, desenhos ou misto), quantos gatinhos adversários e quantas cartelas você quer. Sorteie as bolinhas e toque nos itens da sua cartela para marcar. Quem completar a meta primeiro ganha — empate na mesma bolinha é vitória sua." },
  adedonha:  { icon: "✦", name: "Adedonha Brasileira", page: 48, color: "#e07840",
               tagline: "STOP! Temas malucos contra o gatinho",
               howto: "Sorteia uma letra e você preenche cada tema com uma resposta que comece com ela, correndo contra o relógio e contra o gatinho. Resposta só sua vale 10 pontos, igual à dele ou com diquinha vale 5, em branco ou inválida vale 0. No modo Competitivo o gatinho corre rapidinho e pode gritar STOP antes de você!" },
  diferencas:{ icon: "◐", name: "Ache as Diferenças", page: 52, color: "#2a9d8f",
               tagline: "Duas imagens, olhinhos de águia",
               howto: "Compare as duas ilustrações e toque nas diferenças em qualquer uma delas. Cada acerto fica circulado nas duas. Tocar onde não tem diferença conta erro: Muito Fácil 5 diferenças e 5 erros, Fácil 5 e 3, Médio 7 e 3, Difícil 10 e 3, Expert 10 e só 2 erros!" },
  desafios:  { icon: "Ψ", name: "Desafios Mentais", page: 56, color: "#4361ee",
               tagline: "Pegadinhas e enigmas pra pensar antes de responder",
               howto: "10 desafios rápidos por partida: atenção, lógica, pegadinhas matemáticas, enigmas, interpretação e visual — misturado ou por categoria. Acerto vale 100 pontos mais bônus de rapidez, e a explicação aparece depois de responder. Acertando 6 ou mais, você vence!" },
  detetive:  { icon: "⌕", name: "Casos de Detetive", page: 60, color: "#8a5a3b",
               tagline: "Pistas, suspeitos e um mistério pra resolver",
               howto: "Escolha um caso do arquivo, leia a história, conheça os suspeitos e examine as pistas quantas vezes quiser. Depois responda quem foi, o que aconteceu e qual pista importava. Diquinha custa 30 pontos e caso resolvido ganha carimbo de concluído!" },
};

/* ================= estado da tela ================= */
const $ = (id) => document.getElementById(id);
let current = null; // {game, level, seconds, timerId, won, api:{check,hint,erase}}
const lastLevel = {}; // nível lembrado por jogo durante a sessão
const LEVEL_SYMBOL = { mfacil: "☀", facil: "♡", medio: "★", dificil: "✦", expert: "♛" };
function setMessage(text, kind) {
  const m = $("message"); m.textContent = text || "";
  m.className = "message" + (kind ? " " + kind : "");
}
function startTimer() {
  stopTimer();
  current.seconds = 0; $("timer").textContent = "◷ 0:00";
  current.timerId = setInterval(() => {
    current.seconds++;
    $("timer").textContent = "◷ " + fmtTime(current.seconds);
  }, 1000);
}
function stopTimer() { if (current && current.timerId) { clearInterval(current.timerId); current.timerId = null; } }

function renderHome() {
  $("gameGrid").innerHTML = Object.entries(GAMES).map(([id, g]) => {
    const pills = LEVELS.map((l) => {
      const done = progress[id][l].wins > 0;
      const remembered = (lastLevel[id] || "facil") === l;
      return `<button type="button" class="level-pill${remembered ? " remembered" : ""}" data-game="${id}" data-level="${l}" aria-label="${g.name}, nível ${LEVEL_LABEL[l]}${done ? ", já concluído" : ""}">${LEVEL_SYMBOL[l]} ${LEVEL_LABEL[l]}${done ? ' <span class="done-check" aria-hidden="true">✓</span>' : ""}</button>`;
    }).join("");
    return `<article class="game-card" style="--game-color:${g.color}">
      <span class="page-seal" aria-hidden="true">pág. ${g.page}</span>
      <button type="button" class="game-card-head" data-game="${id}" aria-label="Jogar ${g.name}">
        <span class="game-icon" aria-hidden="true">${g.icon}</span>
        <span><h3>${g.name}</h3><p class="game-tagline">${g.tagline}</p></span>
      </button>
      <div class="card-levels">${pills}</div>
    </article>`;
  }).join("");
  document.querySelectorAll(".game-card-head").forEach((head) =>
    head.addEventListener("click", () => openGame(head.dataset.game, lastLevel[head.dataset.game] || "facil")));
  document.querySelectorAll(".level-pill").forEach((pill) =>
    pill.addEventListener("click", () => openGame(pill.dataset.game, pill.dataset.level)));
}

function openGame(game, level) {
  $("home").classList.add("hidden");
  $("gameScreen").classList.remove("hidden");
  window.scrollTo(0, 0);
  startGame(game, level);
}
function goHome() {
  stopTimer(); current = null;
  $("gameScreen").classList.add("hidden");
  $("home").classList.remove("hidden");
  $("winOverlay").classList.add("hidden");
  renderHome();
  window.scrollTo(0, 0);
}
function startGame(game, level) {
  stopTimer();
  lastLevel[game] = level;
  current = { game, level, seconds: 0, timerId: null, won: false, api: null };
  const g = GAMES[game];
  $("gameScreen").style.setProperty("--game-color", g.color);
  $("pageLine").textContent = `pág. ${g.page} · ${g.tagline}`;
  $("gameTitle").textContent = g.name;
  document.querySelectorAll(".level-btn").forEach((b) => {
    const l = b.dataset.level;
    b.classList.toggle("active", l === level);
    b.innerHTML = `${LEVEL_SYMBOL[l]} ${LEVEL_LABEL[l]}` +
      (progress[game][l].wins > 0 ? ' <span class="done-check" aria-hidden="true">✓</span>' : "");
  });
  const best = progress[game][level].best;
  $("bestTime").textContent = best != null ? `Seu melhor tempo neste nível: ◷ ${fmtTime(best)}` : "";
  $("bestTime").classList.toggle("hidden", best == null);
  $("howto").textContent = g.howto;
  $("howtoBox").open = false;
  setMessage("");
  $("boardWrap").innerHTML = ""; $("side").innerHTML = "";
  BUILDERS[game](level);
  $("eraseBtn").classList.toggle("hidden", !(current.api && current.api.erase));
  $("hintBtn").classList.toggle("hidden", !(current.api && current.api.hint));
  startTimer();
}

function showEndDialog({ win, extraText, revealText }) {
  const next = LEVELS[LEVELS.indexOf(current.level) + 1];
  $("winTitle").textContent = win ? "Você conseguiu!" : "Quase lá!";
  $("winText").textContent = extraText ||
    (win
      ? `Você venceu ${GAMES[current.game].name} no nível ${LEVEL_LABEL[current.level]}. O gatinho está orgulhoso! ✿`
      : "Não foi dessa vez, mas você chegou pertinho. Tenta de novo? ♡");
  $("winReveal").textContent = revealText || "";
  $("winReveal").classList.toggle("hidden", !revealText);
  const best = progress[current.game][current.level].best;
  $("winTime").textContent = win
    ? `◷ Tempo: ${fmtTime(current.seconds)}` +
      (current.isBest ? " · novo recorde! ★" : best != null ? ` · seu recorde: ${fmtTime(best)}` : "")
    : `◷ Tempo: ${fmtTime(current.seconds)}`;
  $("winNext").textContent = next ? `Tentar o nível ${LEVEL_LABEL[next]}` : "";
  $("winNext").classList.toggle("hidden", !next);
  $("winOverlay").classList.remove("hidden");
  if (win) launchConfetti();
}
function winGame(extraText, revealText) {
  if (!current || current.won) return;
  current.won = true; stopTimer();
  current.isBest = recordWin(current.game, current.level, current.seconds);
  showEndDialog({ win: true, extraText, revealText });
}
function loseGame(extraText, revealText) {
  if (!current || current.won) return;
  current.won = true; stopTimer();
  showEndDialog({ win: false, extraText, revealText });
}

/* confete lilás/rosa/dourado */
function launchConfetti() {
  const canvas = $("confetti"), ctx = canvas.getContext("2d");
  canvas.width = innerWidth; canvas.height = innerHeight;
  const colors = ["#9b7ede", "#cdb2f5", "#f2a7c3", "#f6c453", "#ffffff"];
  const pieces = Array.from({ length: 130 }, () => ({
    x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.5,
    w: 6 + Math.random() * 7, h: 8 + Math.random() * 8,
    vy: 2 + Math.random() * 3, vx: -1.2 + Math.random() * 2.4,
    rot: Math.random() * Math.PI, vr: -0.1 + Math.random() * 0.2,
    color: choice(colors), star: Math.random() < 0.25,
  }));
  const t0 = performance.now();
  (function frame(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
      if (p.star) { ctx.font = p.w * 2 + "px serif"; ctx.fillText("✦", -p.w, p.w); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (t - t0 < 3200) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })(t0);
}

/* ajudantes de DOM */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function fitCellSize(cols, maxPx, minPx) {
  const avail = Math.min(innerWidth - 100, maxPx);
  return Math.max(minPx, Math.floor(avail / cols) - 3);
}
function letterKeyboard(onKey, extra) {
  const wrap = el("div", "panel");
  wrap.appendChild(el("h4", null, "Teclado"));
  const kb = el("div", "keyboard");
  for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    const b = el("button", "key", ch); b.type = "button";
    b.addEventListener("click", () => onKey(ch));
    kb.appendChild(b);
  }
  const del = el("button", "key wide", "⌫ Apagar"); del.type = "button";
  del.addEventListener("click", () => onKey(""));
  kb.appendChild(del);
  if (extra) kb.appendChild(extra);
  wrap.appendChild(kb);
  return wrap;
}

/* ================= construtores de jogos ================= */
const BUILDERS = {};

/* ---------- Palavra Cruzada ---------- */
BUILDERS.cruzada = function (level) {
  const cfg = {
    mfacil:  { target: 4,  minLen: 3, maxLen: 5, maxSize: 8 },
    facil:   { target: 6,  minLen: 3, maxLen: 6, maxSize: 9 },
    medio:   { target: 9,  minLen: 3, maxLen: 8, maxSize: 11 },
    dificil: { target: 12, minLen: 4, maxLen: 9, maxSize: 13 },
    expert:  { target: 14, minLen: 4, maxLen: 10, maxSize: 14 },
  }[level];
  const data = generateCrossGrid(CROSS_BANK, cfg);
  const starts = numberSlots(data.slots);
  const values = new Map();   // "r,c" -> letra digitada
  const hinted = new Set();
  let sel = null, dir = "H";

  const size = fitCellSize(data.cols, 520, 20);
  const grid = el("div", "grid");
  grid.style.gridTemplateColumns = `repeat(${data.cols}, ${size}px)`;
  const cellEls = new Map();
  for (let r = 0; r < data.rows; r++) for (let c = 0; c < data.cols; c++) {
    const k = r + "," + c;
    const cell = el("div", "cell" + (data.cells.has(k) ? "" : " block"));
    cell.style.width = cell.style.height = size + "px";
    cell.style.fontSize = Math.max(15, size * 0.52) + "px";
    if (data.cells.has(k)) {
      if (starts.has(k)) cell.appendChild(el("span", "num", starts.get(k).n));
      cell.appendChild(el("span", "ch", ""));
      cell.addEventListener("click", () => select(r, c, true));
      cellEls.set(k, cell);
    }
    grid.appendChild(cell);
  }
  $("boardWrap").appendChild(grid);

  const clueBar = el("div", "current-clue", "Toque numa casinha para começar ✦");
  $("side").appendChild(clueBar);
  $("side").appendChild(letterKeyboard(typeLetter));
  const cluePanels = {};
  for (const [d, label] of [["H", "Horizontais →"], ["V", "Verticais ↓"]]) {
    const panel = el("div", "panel");
    panel.appendChild(el("h4", null, label));
    const ul = el("ul", "clue-list");
    data.slots.filter((s) => s.dir === d).sort((a, b) => a.n - b.n).forEach((s) => {
      const li = el("li");
      li.innerHTML = `<b>${s.n}.</b> `;
      li.appendChild(document.createTextNode(s.clue + ` (${s.answer.length})`));
      li.addEventListener("click", () => { dir = d; select(s.r, s.c, false); });
      s._li = li; ul.appendChild(li);
    });
    panel.appendChild(ul);
    $("side").appendChild(panel);
    cluePanels[d] = panel;
  }
  const slotAt = (r, c, d) => data.slots.find((s) => s.dir === d &&
    slotCells(s).some(([rr, cc]) => rr === r && cc === c));
  function currentSlot() { return sel ? slotAt(sel[0], sel[1], dir) || slotAt(sel[0], sel[1], dir === "H" ? "V" : "H") : null; }
  function select(r, c, toggle) {
    if (toggle && sel && sel[0] === r && sel[1] === c) dir = dir === "H" ? "V" : "H";
    else if (!slotAt(r, c, dir)) dir = dir === "H" ? "V" : "H";
    sel = [r, c]; paint();
  }
  function paint() {
    const slot = currentSlot();
    const inWord = new Set(slot ? slotCells(slot).map(([r, c]) => r + "," + c) : []);
    for (const [k, cell] of cellEls) {
      cell.classList.toggle("inword", inWord.has(k));
      cell.classList.toggle("sel", !!sel && k === sel[0] + "," + sel[1]);
      cell.querySelector(".ch").textContent = values.get(k) || "";
      cell.classList.toggle("hinted", hinted.has(k));
    }
    data.slots.forEach((s) => {
      s._li.classList.toggle("active", s === slot);
      s._li.classList.toggle("done", slotCells(s).every(([r, c], i) => values.get(r + "," + c) === s.answer[i]));
    });
    if (slot) clueBar.textContent = `${slot.n}${slot.dir === "H" ? "→" : "↓"} ${slot.clue} (${slot.answer.length} letras)`;
  }
  function advance(back) {
    const slot = currentSlot(); if (!slot) return;
    const cells = slotCells(slot);
    const i = cells.findIndex(([r, c]) => r === sel[0] && c === sel[1]);
    const next = cells[i + (back ? -1 : 1)];
    if (next) sel = next;
  }
  function typeLetter(ch) {
    if (!sel || current.won) return;
    const k = sel[0] + "," + sel[1];
    if (ch) { values.set(k, ch); advance(false); }
    else if (values.get(k)) values.delete(k);
    else { advance(true); values.delete(sel[0] + "," + sel[1]); }
    paint(); maybeWin();
  }
  function maybeWin() {
    for (const [k, answer] of data.cells) if (values.get(k) !== answer) return;
    paint(); winGame();
  }
  current.api = {
    check() {
      let wrong = 0, empty = 0;
      for (const [k, answer] of data.cells) {
        const v = values.get(k), cell = cellEls.get(k);
        cell.classList.remove("wrong", "right");
        if (!v) empty++;
        else if (v !== answer) { wrong++; cell.classList.add("wrong"); }
        else cell.classList.add("right");
      }
      setTimeout(() => cellEls.forEach((c) => c.classList.remove("wrong", "right")), 1600);
      if (!wrong && !empty) winGame();
      else setMessage(wrong ? `${wrong} letrinha(s) errada(s) em rosa. Você consegue! ★`
                             : `Tudo certo até aqui! Faltam ${empty} casinha(s). ✦`,
                      wrong ? "bad" : "good");
    },
    hint() {
      const emptyCells = [...data.cells].filter(([k, a]) => values.get(k) !== a);
      if (!emptyCells.length) return;
      const target = sel && values.get(sel[0] + "," + sel[1]) !== data.cells.get(sel[0] + "," + sel[1])
        ? [sel[0] + "," + sel[1], data.cells.get(sel[0] + "," + sel[1])]
        : choice(emptyCells);
      values.set(target[0], target[1]); hinted.add(target[0]);
      const [r, c] = target[0].split(",").map(Number); sel = [r, c];
      paint(); setMessage("Diquinha: revelei uma letrinha em rosa ♡");
      maybeWin();
    },
    key(ch) { typeLetter(ch); },
    erase() { typeLetter(""); },
  };
  paint();
};

/* ---------- Caça-Palavras ---------- */
BUILDERS.caca = function (level) {
  const data = generateWordSearch(level);
  const found = new Set();
  let firstPick = null;
  const PASTEL = [
    ["#ffd9e8", "#a4134f"], ["#d9f2e2", "#177a4c"], ["#dbeafe", "#2456a6"],
    ["#fff0c9", "#946a00"], ["#eadcff", "#6a3fb5"], ["#ffe3d3", "#a64d14"],
    ["#d3f4f0", "#0f7a72"], ["#ffd9d9", "#a61c1c"], ["#e6f4c9", "#5d7a14"],
    ["#d9e2ff", "#33449e"],
  ];
  const size = Math.max(20, Math.floor((Math.min(innerWidth - 20, 640)) / data.size) - 2);
  const grid = el("div", "grid caca-grid");
  grid.style.gridTemplateColumns = `repeat(${data.size}, ${size}px)`;
  const cellEls = [];
  for (let r = 0; r < data.size; r++) {
    cellEls.push([]);
    for (let c = 0; c < data.size; c++) {
      const cell = el("div", "cell", data.grid[r][c]);
      cell.style.width = cell.style.height = size + "px";
      cell.style.fontSize = Math.max(15, size * 0.58) + "px";
      cell.dataset.r = r; cell.dataset.c = c;
      cellEls[r].push(cell); grid.appendChild(cell);
    }
  }
  $("boardWrap").appendChild(grid);

  const panel = el("div", "panel");
  panel.appendChild(el("h4", null, "Tema: " + data.theme + " ✿"));
  const chips = el("div", "chips");
  const chipEls = new Map();
  for (const { word } of shuffle(data.placed)) {
    const chip = el("span", "chip", word);
    chipEls.set(word, chip); chips.appendChild(chip);
  }
  panel.appendChild(chips);
  $("side").appendChild(panel);

  function lineBetween(a, b) {
    const dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]);
    const lenR = Math.abs(b[0] - a[0]), lenC = Math.abs(b[1] - a[1]);
    if (!(dr === 0 || dc === 0 || lenR === lenC)) return null;
    const len = Math.max(lenR, lenC) + 1;
    return Array.from({ length: len }, (_, i) => [a[0] + dr * i, a[1] + dc * i]);
  }
  function confirmCells(cells) {
    if (!cells || cells.length < 2) { setMessage("Arraste sobre a palavra, ou toque na primeira e na última letra ✿", "bad"); return; }
    const text = cells.map(([rr, cc]) => data.grid[rr][cc]).join("");
    const hit = data.placed.find((p) => !found.has(p.word) &&
      (p.word === text || p.word === [...text].reverse().join("")));
    if (hit) {
      const [bg, fg] = PASTEL[found.size % PASTEL.length];
      found.add(hit.word);
      hit.cells.forEach(([rr, cc]) => {
        const cell = cellEls[rr][cc];
        cell.classList.add("found");
        cell.style.background = bg; cell.style.color = fg; cell.style.borderColor = fg;
      });
      const chip = chipEls.get(hit.word);
      chip.classList.add("found-chip");
      chip.style.background = bg; chip.style.color = fg; chip.style.borderColor = fg;
      setMessage(`Achou ${hit.word}! ★ Faltam ${data.placed.length - found.size}.`, "good");
      if (found.size === data.placed.length) winGame();
    } else {
      cells.forEach(([rr, cc]) => cellEls[rr][cc].classList.add("wrong"));
      setTimeout(() => cells.forEach(([rr, cc]) => cellEls[rr][cc].classList.remove("wrong")), 700);
      setMessage(`"${text}" não está na lista… tenta outra! ♡`, "bad");
    }
  }
  function pick(r, c) {
    if (current.won) return;
    if (!firstPick) {
      firstPick = [r, c];
      cellEls[r][c].classList.add("pick");
      setMessage("Agora toque na última letra da palavra — ou arraste sobre ela ✦");
      return;
    }
    const cells = lineBetween(firstPick, [r, c]);
    cellEls[firstPick[0]][firstPick[1]].classList.remove("pick");
    firstPick = null;
    confirmCells(cells);
  }
  /* arrastar sobre as letras (dedo ou mouse), com a linha encaixando na direção */
  let dragStart = null, dragCells = [];
  function clearPreview() {
    dragCells.forEach(([rr, cc]) => cellEls[rr][cc].classList.remove("pick"));
    dragCells = [];
  }
  function snapLine(a, b) {
    const dr = b[0] - a[0], dc = b[1] - a[1];
    if (!dr && !dc) return [a];
    const stepR = Math.sign(dr), stepC = Math.sign(dc);
    const straight = lineBetween(a, b);
    if (straight) return straight;
    const len = Math.round(Math.max(Math.abs(dr), Math.abs(dc)));
    const cells = [];
    for (let i = 0; i <= len; i++) {
      const rr = a[0] + stepR * i, cc = a[1] + stepC * i;
      if (rr < 0 || cc < 0 || rr >= data.size || cc >= data.size) break;
      cells.push([rr, cc]);
    }
    return cells;
  }
  function cellAt(x, y) {
    const node = document.elementFromPoint(x, y);
    if (!node || node.dataset.r === undefined) return null;
    return [Number(node.dataset.r), Number(node.dataset.c)];
  }
  grid.addEventListener("pointerdown", (e) => {
    if (current.won) return;
    const at = cellAt(e.clientX, e.clientY);
    if (!at) return;
    e.preventDefault();
    dragStart = at; dragCells = [at];
    cellEls[at[0]][at[1]].classList.add("pick");
    try { grid.setPointerCapture(e.pointerId); } catch (_) {}
  });
  grid.addEventListener("pointermove", (e) => {
    if (!dragStart) return;
    const at = cellAt(e.clientX, e.clientY);
    if (!at) return;
    clearPreview();
    dragCells = snapLine(dragStart, at);
    dragCells.forEach(([rr, cc]) => cellEls[rr][cc].classList.add("pick"));
  });
  function endDrag(e) {
    if (!dragStart) return;
    const cells = dragCells, start = dragStart;
    dragStart = null; clearPreview();
    if (cells.length >= 2) {
      if (firstPick) { cellEls[firstPick[0]][firstPick[1]].classList.remove("pick"); firstPick = null; }
      confirmCells(cells);
    } else {
      pick(start[0], start[1]); // toque simples: primeira/última letra
    }
    void e;
  }
  grid.addEventListener("pointerup", endDrag);
  grid.addEventListener("pointercancel", () => { dragStart = null; clearPreview(); });
  current.api = {
    check() {
      const left = data.placed.length - found.size;
      setMessage(left === 0 ? "Você achou todas! ✦" :
        `Você já achou ${found.size} de ${data.placed.length}. Faltam ${left} palavrinha(s) escondidas. ⌕`,
        left === 0 ? "good" : "");
      if (left === 0) winGame();
    },
    hint() {
      const rest = data.placed.filter((p) => !found.has(p.word));
      if (!rest.length) return;
      const p = choice(rest);
      const [r, c] = p.cells[0];
      cellEls[r][c].classList.remove("pulse"); void cellEls[r][c].offsetWidth;
      cellEls[r][c].classList.add("pulse");
      setMessage(`Diquinha: "${p.word}" começa na casinha piscando ✦`);
    },
    erase() {
      if (firstPick) { cellEls[firstPick[0]][firstPick[1]].classList.remove("pick"); firstPick = null; setMessage(""); }
    },
  };
};

/* ---------- motor de encaixe (Numerex e Letrex) ---------- */
function buildFitGame(data, level, opts) {
  /* data: {rows, cols, cells:Map solução, slots:[{dir,r,c,answer}]} */
  const starts = numberSlots(data.slots);
  const placed = new Map();       // slot -> item encaixado
  const givenCells = new Set();   // casinhas já reveladas
  const givenRatio = { mfacil: 0.45, facil: 0.3, medio: 0.18, dificil: 0.08, expert: 0.03 }[level];
  const allKeys = [...data.cells.keys()];
  shuffle(allKeys).slice(0, Math.floor(allKeys.length * givenRatio))
    .forEach((k) => givenCells.add(k));
  let selSlot = null, selItem = null;
  const marks = new Map(); // k -> 'right'|'wrong' (igual Sudoku)

  const size = fitCellSize(data.cols, 520, 20);
  const grid = el("div", "grid");
  grid.style.gridTemplateColumns = `repeat(${data.cols}, ${size}px)`;
  const cellEls = new Map();
  for (let r = 0; r < data.rows; r++) for (let c = 0; c < data.cols; c++) {
    const k = r + "," + c;
    const cell = el("div", "cell" + (data.cells.has(k) ? "" : " block"));
    cell.style.width = cell.style.height = size + "px";
    cell.style.fontSize = Math.max(15, size * 0.52) + "px";
    if (data.cells.has(k)) {
      if (starts.has(k)) cell.appendChild(el("span", "num", starts.get(k).n));
      cell.appendChild(el("span", "ch", ""));
      cell.addEventListener("click", () => tapCell(r, c));
      cellEls.set(k, cell);
    }
    grid.appendChild(cell);
  }
  $("boardWrap").appendChild(grid);

  const statusBar = el("div", "current-clue", opts.startMsg);
  $("side").appendChild(statusBar);
  const panel = el("div", "panel");
  panel.appendChild(el("h4", null, opts.listTitle));
  const chipsWrap = el("div", "chips");
  const items = shuffle(data.slots.map((s) => s.answer));
  const chipEls = new Map();
  for (const item of items) {
    const chip = el("button", "chip", item); chip.type = "button";
    chip.addEventListener("click", () => tapItem(item));
    chipEls.set(item, chip); chipsWrap.appendChild(chip);
  }
  panel.appendChild(chipsWrap);
  $("side").appendChild(panel);
  const removeBtn = el("button", "btn btn-soft hidden", "↩ Tirar da fileira selecionada");
  removeBtn.type = "button";
  removeBtn.addEventListener("click", () => {
    if (selSlot && placed.has(selSlot)) { placed.delete(selSlot); paint(); }
  });
  $("side").appendChild(removeBtn);

  const slotsAt = (r, c) => data.slots.filter((s) =>
    slotCells(s).some(([rr, cc]) => rr === r && cc === c));
  function displayValue(k) {
    if (givenCells.has(k)) return data.cells.get(k);
    for (const [slot, item] of placed) {
      const cells = slotCells(slot);
      const i = cells.findIndex(([r, c]) => r + "," + c === k);
      if (i >= 0) return item[i];
    }
    return "";
  }
  function conflicts(slot, item) {
    return slotCells(slot).some(([r, c], i) => {
      const k = r + "," + c;
      if (givenCells.has(k) && data.cells.get(k) !== item[i]) return true;
      for (const [other, otherItem] of placed) {
        if (other === slot) continue;
        const j = slotCells(other).findIndex(([rr, cc]) => rr === r && cc === c);
        if (j >= 0 && otherItem[j] !== item[i]) return true;
      }
      return false;
    });
  }
  function tryPlace(slot, item) {
    if (item.length !== slot.answer.length) {
      setMessage(`Essa fileira tem ${slot.answer.length} casinhas e "${item}" tem ${item.length}. ✿`, "bad");
      return false;
    }
    if (conflicts(slot, item)) {
      setMessage(`"${item}" não combina com o que já está na grade nessa fileira. Tenta outra! ♡`, "bad");
      return false;
    }
    for (const [s, it] of [...placed]) if (it === item) placed.delete(s);
    placed.set(slot, item);
    marks.clear();
    selItem = null;
    setMessage(`Encaixou "${item}"! ✦`, "good");
    paint(); maybeWin();
    return true;
  }
  function tapCell(r, c) {
    if (current.won) return;
    const candidates = slotsAt(r, c);
    if (!candidates.length) return;
    if (selItem) {
      const fit = candidates.find((s) => s.answer.length === selItem.length) || candidates[0];
      selSlot = fit;
      if (tryPlace(fit, selItem)) return;
      paint(); return;
    }
    if (selSlot && candidates.includes(selSlot) && candidates.length > 1)
      selSlot = candidates.find((s) => s !== selSlot);
    else selSlot = candidates[0];
    paint();
  }
  function tapItem(item) {
    if (current.won) return;
    const usedIn = [...placed].find(([, it]) => it === item);
    if (usedIn) { selSlot = usedIn[0]; paint(); setMessage(`"${item}" já está na grade — toque em Tirar para soltar.`); return; }
    selItem = selItem === item ? null : item;
    if (selItem && selSlot) { tryPlace(selSlot, selItem); return; }
    paint();
  }
  function paint() {
    const inSlot = new Set(selSlot ? slotCells(selSlot).map(([r, c]) => r + "," + c) : []);
    for (const [k, cell] of cellEls) {
      cell.querySelector(".ch").textContent = displayValue(k);
      cell.classList.toggle("inword", inSlot.has(k));
      cell.classList.toggle("given", givenCells.has(k));
      cell.classList.toggle("right", marks.get(k) === "right");
      cell.classList.toggle("wrong", marks.get(k) === "wrong");
    }
    const used = new Set(placed.values());
    for (const [item, chip] of chipEls) {
      chip.classList.toggle("used", used.has(item));
      chip.classList.toggle("sel", item === selItem);
    }
    removeBtn.classList.toggle("hidden", !(selSlot && placed.has(selSlot)));
    statusBar.textContent = selItem
      ? `"${selItem}" selecionado — agora toque na fileira onde ele encaixa.`
      : selSlot
        ? `Fileira ${selSlot.n}${selSlot.dir === "H" ? "→" : "↓"} (${selSlot.answer.length} casinhas) — toque num item da lista. Toque na grade de novo para virar a direção.`
        : opts.startMsg;
  }
  function isComplete() {
    return placed.size === data.slots.length &&
      data.slots.every((s) => !conflicts(s, placed.get(s)));
  }
  function maybeWin() { if (isComplete()) { paint(); winGame(); } }
  current.api = {
    check() {
      marks.clear();
      let certos = 0, errados = 0;
      for (const [slot, item] of placed) {
        const ok = item === slot.answer;
        if (ok) certos++; else errados++;
        slotCells(slot).forEach(([r, c]) => {
          const k = r + "," + c;
          if (!givenCells.has(k)) marks.set(k, ok ? "right" : "wrong");
        });
      }
      paint();
      const left = data.slots.length - placed.size;
      if (left === 0 && isComplete()) winGame();
      else setMessage(`${certos} no lugar certinho ✓ · ${errados} no lugar errado ✕ · faltam ${left} ${opts.unit}.`,
        errados ? "bad" : "good");
    },
    hint() {
      const wrongOrEmpty = data.slots.filter((s) => placed.get(s) !== s.answer);
      if (!wrongOrEmpty.length) return;
      const slot = choice(wrongOrEmpty);
      for (const [s, it] of [...placed]) if (it === slot.answer || s === slot) placed.delete(s);
      // limpa cruzamentos que brigam com a resposta certa
      for (const [s, it] of [...placed]) if (conflicts(slot, slot.answer) &&
          slotCells(s).some(([r, c]) => slotCells(slot).some(([rr, cc]) => rr === r && cc === c)))
        placed.delete(s);
      placed.set(slot, slot.answer);
      selSlot = slot; selItem = null;
      paint();
      setMessage(`Diquinha: "${slot.answer}" vai na fileira ${slot.n}${slot.dir === "H" ? "→" : "↓"} ♡`);
      maybeWin();
    },
    erase() {
      if (selSlot && placed.has(selSlot)) { placed.delete(selSlot); paint(); }
      else if (selItem) { selItem = null; paint(); }
    },
  };
  paint();
}

BUILDERS.numerex = function (level) {
  const data = generateNumerex(level);
  buildFitGame(data, level, {
    listTitle: "Números para encaixar",
    unit: "número(s)",
    startMsg: "Toque numa fileira da grade e depois no número que encaixa nela #",
  });
};
BUILDERS.letrex = function (level) {
  const cfg = {
    mfacil:  { target: 4,  minLen: 3, maxLen: 5, maxSize: 8 },
    facil:   { target: 6,  minLen: 3, maxLen: 6, maxSize: 9 },
    medio:   { target: 9,  minLen: 3, maxLen: 8, maxSize: 11 },
    dificil: { target: 12, minLen: 4, maxLen: 9, maxSize: 13 },
    expert:  { target: 14, minLen: 4, maxLen: 10, maxSize: 14 },
  }[level];
  const data = generateCrossGrid(CROSS_BANK, cfg);
  buildFitGame(data, level, {
    listTitle: "Palavras para encaixar",
    unit: "palavra(s)",
    startMsg: "Toque numa fileira da grade e depois na palavra que encaixa nela Aa",
  });
};

/* ---------- Sudoku ---------- */
BUILDERS.sudoku = function (level) {
  const data = generateSudoku(level);
  const values = data.puzzle.slice();
  const notes = Array.from({ length: 81 }, () => new Set());
  let sel = -1, notesMode = false;

  const size = fitCellSize(9, 500, 30);
  const grid = el("div", "grid sudoku");
  grid.style.gridTemplateColumns = `repeat(9, ${size}px)`;
  const cellEls = [];
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9), c = i % 9;
    const cell = el("div", "cell" + (c % 3 === 2 && c < 8 ? " br" : "") + (r % 3 === 2 && r < 8 ? " bb" : ""));
    cell.style.width = cell.style.height = size + "px";
    cell.style.fontSize = Math.max(16, size * 0.55) + "px";
    if (data.givens[i]) cell.classList.add("given");
    cell.addEventListener("click", () => { sel = i; paint(); });
    cellEls.push(cell); grid.appendChild(cell);
  }
  $("boardWrap").appendChild(grid);

  const panel = el("div", "panel");
  panel.appendChild(el("h4", null, "Números"));
  const kb = el("div", "keyboard");
  for (let n = 1; n <= 9; n++) {
    const b = el("button", "key", String(n)); b.type = "button";
    b.addEventListener("click", () => put(n));
    kb.appendChild(b);
  }
  const del = el("button", "key wide", "⌫ Apagar"); del.type = "button";
  del.addEventListener("click", () => put(0));
  kb.appendChild(del);
  const notesBtn = el("button", "key wide", "✎ Notas"); notesBtn.type = "button";
  notesBtn.addEventListener("click", () => {
    notesMode = !notesMode;
    notesBtn.classList.toggle("toggle-on", notesMode);
    setMessage(notesMode ? "Modo notas ligado: os números ficam pequenininhos ✎" : "Modo notas desligado.");
  });
  kb.appendChild(notesBtn);
  panel.appendChild(kb);
  $("side").appendChild(panel);
  const leftPanel = el("div", "panel");
  $("side").appendChild(leftPanel);

  function paint() {
    const sr = sel >= 0 ? Math.floor(sel / 9) : -1, sc = sel >= 0 ? sel % 9 : -1;
    for (let i = 0; i < 81; i++) {
      const r = Math.floor(i / 9), c = i % 9, cell = cellEls[i];
      cell.classList.toggle("sel", i === sel);
      cell.classList.toggle("peer", sel >= 0 && i !== sel &&
        (r === sr || c === sc || (Math.floor(r / 3) === Math.floor(sr / 3) && Math.floor(c / 3) === Math.floor(sc / 3))));
      cell.classList.toggle("same", sel >= 0 && values[sel] !== 0 && values[i] === values[sel] && i !== sel);
      if (values[i]) cell.textContent = values[i];
      else if (notes[i].size) {
        cell.innerHTML = `<span class="notes">${[1,2,3,4,5,6,7,8,9]
          .map((n) => `<span>${notes[i].has(n) ? n : ""}</span>`).join("")}</span>`;
      } else cell.textContent = "";
    }
    const counts = Array(10).fill(0);
    values.forEach((v) => { if (v) counts[v]++; });
    leftPanel.innerHTML = "<h4>Faltam colocar</h4>" +
      [1,2,3,4,5,6,7,8,9].map((n) =>
        `<span class="badge${counts[n] === 9 ? " won" : ""}" style="margin:2px">${n}: ${9 - counts[n]}</span>`).join("");
  }
  function put(n) {
    if (sel < 0 || current.won) { if (sel < 0) setMessage("Toque numa casinha primeiro ✿"); return; }
    if (data.givens[sel]) { setMessage("Esse número já veio prontinho na grade ✦"); return; }
    if (notesMode && n) {
      values[sel] = 0;
      notes[sel].has(n) ? notes[sel].delete(n) : notes[sel].add(n);
    } else {
      values[sel] = n; notes[sel].clear();
      cellEls[sel].classList.remove("wrong", "right");
      if (n) { // limpa a nota desse número nas casinhas vizinhas
        const r = Math.floor(sel / 9), c = sel % 9;
        for (let i = 0; i < 81; i++) {
          const rr = Math.floor(i / 9), cc = i % 9;
          if (rr === r || cc === c || (Math.floor(rr / 3) === Math.floor(r / 3) && Math.floor(cc / 3) === Math.floor(c / 3)))
            notes[i].delete(n);
        }
      }
    }
    paint();
    if (values.every((v) => v !== 0)) {
      if (sudokuValidComplete(values)) winGame();
      else setMessage("Grade cheia, mas algum número se repetiu. Toque em Conferir! ⌕", "bad");
    }
  }
  current.api = {
    check() {
      let wrong = 0, right = 0, empty = 0;
      for (let i = 0; i < 81; i++) {
        cellEls[i].classList.remove("wrong", "right");
        if (!values[i]) empty++;
        else if (!data.givens[i] && values[i] !== data.solution[i]) { wrong++; cellEls[i].classList.add("wrong"); }
        else if (!data.givens[i]) { right++; cellEls[i].classList.add("right"); }
      }
      if (!wrong && !empty) winGame();
      else setMessage(`${right} certo(s) ✓ · ${wrong} errado(s) ✕ · faltam ${empty} casinha(s).` +
                      (wrong ? " Os errados estão em rosa com ✕ ♡" : " Tudo certo até aqui! ✦"),
                      wrong ? "bad" : "good");
    },
    hint() {
      let i = sel >= 0 && !data.givens[sel] && values[sel] !== data.solution[sel] ? sel : -1;
      if (i < 0) {
        const empties = [...Array(81).keys()].filter((j) => !data.givens[j] && values[j] !== data.solution[j]);
        if (!empties.length) return;
        i = choice(empties);
      }
      values[i] = data.solution[i]; notes[i].clear(); sel = i;
      cellEls[i].classList.add("hinted");
      paint();
      setMessage(`Diquinha: ali vai o ${data.solution[i]} ♡`);
      if (values.every((v) => v !== 0) && sudokuValidComplete(values)) winGame();
    },
    key(ch) { if (/^[1-9]$/.test(ch)) put(Number(ch)); else if (ch === "") put(0); },
    erase() { put(0); },
  };
  paint();
};

/* ---------- Criptograma ---------- */
BUILDERS.cripto = function (level) {
  const data = generateCrypto(level);
  const guess = {}; // código -> letra
  for (const ch of data.given) guess[data.codeOf[ch]] = ch;
  let selCode = null;

  const wrap = el("div", "crypto");
  const cellEls = [];
  for (const word of data.phrase.split(" ")) {
    const w = el("div", "crypto-word");
    for (const ch of word) {
      const code = data.codeOf[ch];
      const cell = el("button", "crypto-cell" + (data.given.includes(ch) ? " given" : ""));
      cell.type = "button";
      cell.innerHTML = `<span class="ch"></span><span class="code">${code}</span>`;
      cell.addEventListener("click", () => { selCode = code; paint(); });
      cellEls.push({ cell, ch, code });
      w.appendChild(cell);
    }
    wrap.appendChild(w);
  }
  $("boardWrap").appendChild(wrap);
  $("side").appendChild(letterKeyboard(typeLetter));

  function paint() {
    for (const { cell, ch, code } of cellEls) {
      cell.querySelector(".ch").textContent = guess[code] || "";
      cell.classList.toggle("sel", code === selCode);
      cell.classList.toggle("samecode", code === selCode);
      void ch;
    }
  }
  function typeLetter(ch) {
    if (selCode == null || current.won) { if (selCode == null) setMessage("Toque numa casinha primeiro ✿"); return; }
    if (data.given.some((g) => data.codeOf[g] === selCode)) {
      setMessage("Essa letra já veio revelada de presente ✦"); return;
    }
    if (ch) {
      for (const k of Object.keys(guess))
        if (guess[k] === ch && Number(k) !== selCode &&
            !data.given.some((g) => data.codeOf[g] === Number(k))) delete guess[k];
      guess[selCode] = ch;
    } else delete guess[selCode];
    paint(); maybeWin();
  }
  function decoded() {
    return data.phrase.replace(/[A-Z]/g, (ch) => guess[data.codeOf[ch]] || "·");
  }
  function maybeWin() {
    if (decoded() === data.phrase) winGame(`A frase era: “${data.phrase}” ☾✦`);
  }
  current.api = {
    check() {
      let wrong = 0, empty = 0;
      for (const { cell, ch, code } of cellEls) {
        cell.classList.remove("wrong", "right");
        if (!guess[code]) empty++;
        else if (guess[code] !== ch) { wrong++; cell.classList.add("wrong"); }
        else cell.classList.add("right");
      }
      setTimeout(() => cellEls.forEach(({ cell }) => cell.classList.remove("wrong", "right")), 1600);
      if (!wrong && !empty) maybeWin();
      else setMessage(wrong ? "Algumas letras em rosa não combinam… repensa aí ☾"
                             : `Caminho certo! Faltam ${empty} letrinha(s). ✦`,
                      wrong ? "bad" : "good");
    },
    hint() {
      const rest = [...new Set(data.phrase.replace(/[^A-Z]/g, ""))]
        .filter((ch) => guess[data.codeOf[ch]] !== ch);
      if (!rest.length) return;
      const ch = choice(rest);
      for (const k of Object.keys(guess)) if (guess[k] === ch) delete guess[k];
      guess[data.codeOf[ch]] = ch; selCode = data.codeOf[ch];
      paint();
      setMessage(`Diquinha: o número ${data.codeOf[ch]} é a letra ${ch} ♡`);
      maybeWin();
    },
    key(ch) { typeLetter(ch); },
    erase() { typeLetter(""); },
  };
  paint();
};

/* ---------- Senha Secreta ---------- */
BUILDERS.senha = function (level) {
  const data = generateSenha(level);
  let guess = Array(data.pegs).fill(null);
  let triesLeft = data.tries;
  let over = false;
  let mode = "simbolo"; // "simbolo" (★ ♡ ☾ ☀ ✿ ◆) ou "numero" (1 2 3…)
  const historyData = [];

  const labelFor = (i) => (mode === "numero" ? String(i + 1) : PEG_COLORS[i].symbol);
  const nameFor = (i) => (mode === "numero" ? `Número ${i + 1}` : PEG_COLORS[i].name);

  const board = el("div");
  board.style.minWidth = "min(78vw, 340px)";

  // alternância de modo: símbolos ou números (trocar não reinicia a partida)
  const modeRow = el("div", "chips");
  modeRow.style.cssText = "justify-content:center;margin-bottom:14px";
  const modeBtns = {};
  [["simbolo", "✦ Símbolos"], ["numero", "123 Números"]].forEach(([m, text]) => {
    const b = el("button", "chip" + (m === mode ? " sel" : ""), text);
    b.type = "button";
    b.addEventListener("click", () => {
      if (mode === m) return;
      mode = m;
      paintAll();
    });
    modeBtns[m] = b;
    modeRow.appendChild(b);
  });
  board.appendChild(modeRow);

  const currentRow = el("div", "pegs");
  board.appendChild(currentRow);
  const sendBtn = el("button", "btn btn-primary", "Enviar palpite ★");
  sendBtn.type = "button";
  sendBtn.style.cssText = "display:block;margin:16px auto 4px";
  board.appendChild(sendBtn);
  const triesEl = el("p", null, "");
  triesEl.style.cssText = "text-align:center;color:var(--ink-soft);font-weight:700;margin:8px 0 0";
  board.appendChild(triesEl);
  $("boardWrap").appendChild(board);

  const palettePanel = el("div", "panel");
  const paletteTitle = el("h4", null, "");
  palettePanel.appendChild(paletteTitle);
  const palette = el("div", "palette");
  palettePanel.appendChild(palette);
  $("side").appendChild(palettePanel);
  const histPanel = el("div", "panel");
  histPanel.appendChild(el("h4", null, "Seus palpites"));
  const history = el("div", "history");
  histPanel.appendChild(history);
  $("side").appendChild(histPanel);

  function paintPalette() {
    paletteTitle.textContent = mode === "numero" ? "Números — toque para montar" : "Símbolos — toque para montar";
    palette.innerHTML = "";
    for (let i = 0; i < data.colors; i++) {
      const peg = el("button", "peg", labelFor(i));
      peg.type = "button"; peg.title = nameFor(i);
      peg.setAttribute("aria-label", nameFor(i));
      peg.style.background = PEG_COLORS[i].css;
      peg.addEventListener("click", () => {
        if (over || current.won) return;
        const slot = guess.indexOf(null);
        if (slot === -1) { setMessage("Sequência cheia! Toque num espaço para trocar, ou envie ★"); return; }
        guess[slot] = i; paint();
      });
      palette.appendChild(peg);
    }
  }
  function paintHistory() {
    history.innerHTML = "";
    if (!historyData.length) {
      history.appendChild(el("p", null, "Nenhum palpite ainda. Boa sorte! ♡"));
      return;
    }
    historyData.forEach(({ guess: g, exact, colorOnly }) => {
      const row = el("div", "history-row");
      const pegs = el("div", "pegs");
      g.forEach((v) => {
        const peg = el("span", "peg small", labelFor(v));
        peg.style.background = PEG_COLORS[v].css; peg.title = nameFor(v);
        pegs.appendChild(peg);
      });
      row.appendChild(pegs);
      row.appendChild(el("div", "feedback",
        `${"★".repeat(exact)}${"☆".repeat(colorOnly)}` +
        `\n${exact} no lugar · ${colorOnly} fora do lugar`));
      history.appendChild(row);
    });
  }
  function paint() {
    currentRow.innerHTML = "";
    if (over) {
      data.secret.forEach((g) => {
        const peg = el("span", "peg", labelFor(g));
        peg.style.background = PEG_COLORS[g].css; peg.title = nameFor(g);
        currentRow.appendChild(peg);
      });
    } else {
      guess.forEach((g, i) => {
        const peg = el("button", "peg" + (g == null ? " empty" : ""), g == null ? "?" : labelFor(g));
        peg.type = "button";
        if (g != null) { peg.style.background = PEG_COLORS[g].css; peg.title = nameFor(g); }
        peg.addEventListener("click", () => { if (!over) { guess[i] = null; paint(); } });
        currentRow.appendChild(peg);
      });
    }
    triesEl.textContent = over ? "" : `Tentativas restantes: ${triesLeft}`;
    sendBtn.disabled = over;
  }
  function paintAll() {
    Object.entries(modeBtns).forEach(([m, b]) => b.classList.toggle("sel", m === mode));
    paintPalette();
    paintHistory();
    paint();
  }
  sendBtn.addEventListener("click", () => {
    if (over || current.won) return;
    if (guess.some((g) => g == null)) { setMessage("Complete todos os espaços antes de enviar ♡", "bad"); return; }
    const { exact, colorOnly } = mastermindScore(data.secret, guess);
    triesLeft--;
    historyData.unshift({ guess: [...guess], exact, colorOnly });
    paintHistory();
    if (exact === data.pegs) {
      over = true; paint();
      winGame(`Você desvendou a senha em ${data.tries - triesLeft} tentativa(s)! ★♡`);
      return;
    }
    if (triesLeft <= 0) {
      over = true; paint();
      loseGame("Acabaram as tentativas! A senha era esta:",
               data.secret.map((g) => labelFor(g)).join(" "));
      return;
    }
    setMessage(exact ? `${exact} no lugar certinho! Continua ★` : "Nenhum no lugar ainda… ajusta e tenta de novo ♡",
               exact ? "good" : "");
    guess = Array(data.pegs).fill(null);
    paint();
  });
  current.api = {
    check() {
      setMessage(`Restam ${triesLeft} tentativa(s). ★ = lugar certo, ☆ = item certo no lugar errado.`);
    },
    hint() {
      if (over) return;
      const i = rand(data.pegs);
      guess[i] = data.secret[i];
      paint();
      setMessage(mode === "numero"
        ? `Diquinha: a posição ${i + 1} é o número ${data.secret[i] + 1} ♡`
        : `Diquinha: a posição ${i + 1} é ${PEG_COLORS[data.secret[i]].name} ${PEG_COLORS[data.secret[i]].symbol} ♡`);
    },
    erase() {
      if (over) return;
      const filled = guess.map((g, i) => (g == null ? -1 : i)).filter((i) => i >= 0);
      if (filled.length) { guess[filled[filled.length - 1]] = null; paint(); }
    },
  };
  paintAll();
};


/* ---------- Forca ---------- */
BUILDERS.forca = function (level) {
  const data = generateForca(level);
  const used = new Set();
  let errors = 0, over = false;
  const board = el("div", "forca-board");
  const draw = el("div", "forca-draw");
  board.appendChild(draw);
  const slots = el("div", "forca-slots");
  board.appendChild(slots);
  const status = el("p", "forca-status");
  board.appendChild(status);
  $("boardWrap").appendChild(board);
  const cluePanel = el("div", "panel");
  cluePanel.appendChild(el("h4", null, "Tema da palavra"));
  const clueText = el("p", null, (level === "mfacil" || level === "facil") ? `Tema: ${data.tema}` : "Toque em Diquinha para revelar o tema ✿");
  cluePanel.appendChild(clueText);
  $("side").appendChild(cluePanel);
  const kbPanel = letterKeyboard((ch) => { if (ch) guess(ch); });
  $("side").appendChild(kbPanel);
  const keyBtns = {};
  kbPanel.querySelectorAll(".key").forEach((b) => { if (b.textContent.length === 1) keyBtns[b.textContent] = b; });

  function paintDraw() {
    const parts = [
      '<circle cx="150" cy="78" r="20" fill="#fff" stroke="#6b4fa1" stroke-width="3"/>'
      + '<path d="M136 64 L132 48 L146 58 M164 64 L168 48 L154 58" fill="#fff" stroke="#6b4fa1" stroke-width="3" stroke-linejoin="round"/>'
      + '<circle cx="143" cy="76" r="2.4" fill="#6b4fa1"/><circle cx="157" cy="76" r="2.4" fill="#6b4fa1"/>'
      + '<path d="M146 86 Q150 89 154 86" fill="none" stroke="#6b4fa1" stroke-width="2.4" stroke-linecap="round"/>',
      '<path d="M150 98 L150 140" stroke="#6b4fa1" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M150 112 L128 128" stroke="#6b4fa1" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M150 112 L172 128" stroke="#6b4fa1" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M150 140 L134 164" stroke="#6b4fa1" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M150 140 L166 164" stroke="#6b4fa1" stroke-width="4" stroke-linecap="round"/>'
      + '<path d="M150 140 Q182 146 178 122" fill="none" stroke="#6b4fa1" stroke-width="3.4" stroke-linecap="round"/>',
    ];
    draw.innerHTML = '<svg viewBox="0 0 220 190" role="img" aria-label="Desenho da forca">'
      + '<path d="M40 178 L110 178 M62 178 L62 22 L150 22 L150 58" fill="none" stroke="#9b7ede" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
      + parts.slice(0, errors).join("") + "</svg>";
  }
  function paint() {
    paintDraw();
    slots.innerHTML = "";
    for (const ch of data.word) {
      const shown = used.has(ch) || over;
      slots.appendChild(el("span", "forca-slot" + (shown ? " shown" : ""), shown ? ch : ""));
    }
    status.textContent = over ? "" : `Erros: ${errors} de ${data.maxErrors} · faltam ${data.maxErrors - errors}`;
    for (const [ch, b] of Object.entries(keyBtns)) {
      b.disabled = used.has(ch) || over;
      b.classList.toggle("key-right", used.has(ch) && data.word.includes(ch));
      b.classList.toggle("key-wrong", used.has(ch) && !data.word.includes(ch));
    }
  }
  function guess(ch) {
    if (over || current.won || used.has(ch)) return;
    used.add(ch);
    if (!data.word.includes(ch)) {
      errors++;
      setMessage(`Não tem ${ch}… o gatinho ganhou um pedacinho.`, "bad");
    } else {
      setMessage(`Tem ${ch}! ✦`, "good");
    }
    if ([...data.word].every((c) => used.has(c))) {
      over = true; paint();
      winGame(`Você salvou o gatinho e descobriu: ${data.word} ♡`);
      return;
    }
    if (errors >= data.maxErrors) {
      over = true; paint();
      loseGame("O gatinho ficou pendurado! A palavra era:", data.word);
      return;
    }
    paint();
  }
  current.api = {
    check() {
      const left = [...new Set(data.word)].filter((c) => !used.has(c)).length;
      setMessage(`Faltam ${left} letra(s) diferente(s) e restam ${data.maxErrors - errors} erro(s). ♡`);
    },
    hint() {
      clueText.textContent = `Tema: ${data.tema}`;
      setMessage(`Diquinha: o tema é ${data.tema} ♡`);
    },
    key(ch) { if (/^[A-Z]$/.test(ch)) guess(ch); },
    erase() { setMessage("Na forca não dá para apagar a letra chutada ♡"); },
  };
  paint();
};

/* ---------- Adivinha a Palavra ---------- */
BUILDERS.adivinha = function (level) {
  const data = generateAdivinha(level);
  const rows = [];
  let currentGuess = "", over = false;
  const board = el("div", "adivinha-board");
  const grid = el("div", "adivinha-grid");
  board.appendChild(grid);
  const legend = el("div", "adivinha-legend");
  legend.innerHTML = '<span><i class="sw sw-right"></i> lugar certo</span>'
    + '<span><i class="sw sw-present"></i> letra fora do lugar</span>'
    + '<span><i class="sw sw-absent"></i> não tem</span>';
  board.appendChild(legend);
  const sendBtn = el("button", "btn btn-primary", "Enviar palavra ★");
  sendBtn.type = "button";
  sendBtn.style.cssText = "display:block;margin:14px auto 4px";
  board.appendChild(sendBtn);
  $("boardWrap").appendChild(board);
  const kbPanel = letterKeyboard((ch) => typeKey(ch));
  $("side").appendChild(kbPanel);
  const keyBtns = {};
  kbPanel.querySelectorAll(".key").forEach((b) => { if (b.textContent.length === 1) keyBtns[b.textContent] = b; });
  const keyState = {};

  function paint() {
    grid.innerHTML = "";
    for (let r = 0; r < data.tries; r++) {
      const row = el("div", "adivinha-row");
      const done = rows[r];
      for (let c = 0; c < data.len; c++) {
        let cls = "adivinha-cell", text = "";
        if (done) { text = done.guess[c]; cls += " " + done.score[c]; }
        else if (r === rows.length && !over) { text = currentGuess[c] || ""; if (text) cls += " filled"; }
        row.appendChild(el("span", cls, text));
      }
      grid.appendChild(row);
    }
    for (const [ch, b] of Object.entries(keyBtns)) {
      b.className = "key" + (keyState[ch] ? " key-" + keyState[ch] : "");
    }
    sendBtn.disabled = over;
  }
  function typeKey(ch) {
    if (over || current.won) return;
    if (!ch) { currentGuess = currentGuess.slice(0, -1); paint(); return; }
    if (currentGuess.length >= data.len) return;
    currentGuess += ch; paint();
  }
  function submit() {
    if (over || current.won) return;
    if (currentGuess.length < data.len) {
      setMessage(`A palavra tem ${data.len} letras — faltam ${data.len - currentGuess.length}. ♡`, "bad");
      return;
    }
    const guess = currentGuess;
    const score = scoreGuess(data.word, guess);
    rows.push({ guess, score });
    score.forEach((st, i) => {
      const ch = guess[i], prev = keyState[ch];
      if (st === "right" || (st === "present" && prev !== "right") || !prev) keyState[ch] = st;
    });
    currentGuess = "";
    if (guess === data.word) {
      over = true; paint();
      winGame(`Você adivinhou ${data.word} em ${rows.length} tentativa(s)! ★♡`);
      return;
    }
    if (rows.length >= data.tries) {
      over = true; paint();
      loseGame("Acabaram as tentativas! A palavra era:", data.word);
      return;
    }
    const rights = score.filter((x) => x === "right").length;
    const presents = score.filter((x) => x === "present").length;
    setMessage(`${rights} no lugar certinho (roxo) · ${presents} fora do lugar (lilás). Restam ${data.tries - rows.length}.`,
               rights ? "good" : "");
    paint();
  }
  sendBtn.addEventListener("click", submit);
  current.api = {
    check: submit,
    key(ch) { if (/^[A-Z]$/.test(ch)) typeKey(ch); else if (ch === "") typeKey(""); },
    erase() { typeKey(""); },
  };
  paint();
};


/* ---------- Escada de Palavras ---------- */
BUILDERS.escada = function (level) {
  const data = generateEscada(level);
  const chain = [data.start];
  let typing = "", over = false;
  const board = el("div", "escada-board");
  const goal = el("div", "escada-goal");
  goal.innerHTML = `Chegue em <strong>${data.target}</strong> · caminho curtinho: ${data.par} troca(s)`;
  board.appendChild(goal);
  const chainEl = el("div", "escada-chain");
  board.appendChild(chainEl);
  const inputRow = el("div", "adivinha-row escada-input");
  board.appendChild(inputRow);
  const sendBtn = el("button", "btn btn-primary", "Subir um degrau ↗");
  sendBtn.type = "button";
  sendBtn.style.cssText = "display:block;margin:14px auto 4px";
  board.appendChild(sendBtn);
  const undoBtn = el("button", "btn", "↩ Desfazer degrau");
  undoBtn.type = "button";
  undoBtn.style.cssText = "display:block;margin:6px auto 0";
  board.appendChild(undoBtn);
  $("boardWrap").appendChild(board);
  const kbPanel = letterKeyboard((ch) => typeKey(ch));
  $("side").appendChild(kbPanel);

  function paint() {
    chainEl.innerHTML = "";
    chain.forEach((word, i) => {
      const row = el("div", "escada-step" + (i === chain.length - 1 ? " current" : ""));
      row.innerHTML = `<span class="escada-num">${i}</span>` +
        [...word].map((ch, j) => {
          const changed = i > 0 && chain[i - 1][j] !== ch;
          return `<span class="escada-letter${changed ? " changed" : ""}">${ch}</span>`;
        }).join("");
      chainEl.appendChild(row);
    });
    inputRow.innerHTML = "";
    for (let i = 0; i < 4; i++)
      inputRow.appendChild(el("span", "adivinha-cell" + (typing[i] ? " filled" : ""), typing[i] || ""));
    sendBtn.disabled = over;
    undoBtn.disabled = over || chain.length <= 1;
  }
  function typeKey(ch) {
    if (over || current.won) return;
    if (!ch) { typing = typing.slice(0, -1); paint(); return; }
    if (typing.length >= 4) return;
    typing += ch; paint();
  }
  function submit() {
    if (over || current.won) return;
    const word = typing;
    const cur = chain[chain.length - 1];
    if (word.length < 4) { setMessage("Digite a palavra inteira, com 4 letras ♡", "bad"); return; }
    const diffs = [...word].filter((ch, i) => ch !== cur[i]).length;
    if (diffs !== 1) {
      setMessage(diffs === 0 ? "Essa é a mesma palavra — troque uma letrinha ✿"
                             : `Você trocou ${diffs} letras; pode trocar só uma por vez ♡`, "bad");
      return;
    }
    if (!data.bank.has(word)) {
      setMessage(`"${word}" não está no nosso dicionário… tenta outra palavra ♡`, "bad");
      return;
    }
    if (chain.includes(word)) { setMessage("Você já passou por essa palavra ✿", "bad"); return; }
    chain.push(word); typing = "";
    if (word === data.target) {
      over = true; paint();
      const steps = chain.length - 1;
      winGame(steps <= data.par
        ? `Você chegou em ${data.target} no caminho mais curtinho: ${steps} troca(s)! ↗★`
        : `Você chegou em ${data.target} em ${steps} trocas (o curtinho era ${data.par}). ↗♡`);
      return;
    }
    const rest = escadaPath(word, data.target, data.bank);
    setMessage(rest ? `Boa! Faltam pelo menos ${rest.length - 1} troca(s) até ${data.target}. ↗`
                    : "Hmm, desse degrau não dá para chegar — desfaz e tenta outro ♡",
               rest ? "good" : "bad");
    paint();
  }
  sendBtn.addEventListener("click", submit);
  undoBtn.addEventListener("click", () => {
    if (over || chain.length <= 1) return;
    chain.pop(); typing = ""; paint();
    setMessage("Degrau desfeito ♡");
  });
  current.api = {
    check: submit,
    hint() {
      const cur = chain[chain.length - 1];
      const path = escadaPath(cur, data.target, data.bank);
      if (!path || path.length < 2) { setMessage("Desfaz um degrau e tenta outro caminho ♡"); return; }
      setMessage(`Diquinha: o próximo degrau pode ser ${path[1]} ↗`);
    },
    key(ch) { if (/^[A-Z]$/.test(ch)) typeKey(ch); else if (ch === "") typeKey(""); },
    erase() { typeKey(""); },
  };
  paint();
};


/* ---------- Bingo ---------- */
BUILDERS.bingo = function (level) {
  let prefs = { mode: "numeros", cats: 1, cards: 1, letter: true, big: false };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem("gatexBingoPrefs") || "{}")); } catch (e) {}
  const savePrefs = () => { try { localStorage.setItem("gatexBingoPrefs", JSON.stringify(prefs)); } catch (e) {} };
  const data = generateBingo(level, prefs.mode, prefs.cards, prefs.cats);
  const called = [];
  const myMarked = data.cards.map(() => new Set([12]));
  let over = false, autoId = null;
  const goalText = data.goal >= 24 ? "cartela cheia" :
    data.goal === 1 ? "1 linha completa" : `${data.goal} linhas completas`;
  const SYMBOL_COLORS = {"★":"#e05a8a","♡":"#7c3aed","☾":"#6b4fa1","☀":"#f59e0b","✿":"#2f9e6e","◆":"#3b82c4","●":"#e05a8a","▲":"#f97316","✦":"#7c3aed","♛":"#d4a017","⚑":"#e05a8a","☁":"#8ab6d6","✚":"#2f9e6e","♫":"#7c3aed","☂":"#3b82c4","⚘":"#e05a8a","✧":"#f59e0b","♥":"#e11d63","♦":"#3b82c4","♠":"#444444","♣":"#2f9e6e","☯":"#6b4fa1","✩":"#f59e0b","❀":"#e05a8a","⬟":"#7c3aed","⬢":"#3b82c4","◐":"#6b4fa1","◑":"#e05a8a"};
  const label = (item) => {
    if (prefs.mode === "numeros" && /^\d+$/.test(item))
      return "BINGO"[Math.floor((Number(item) - 1) / 15)] + "-" + item;
    return item;
  };

  const board = el("div", "bingo-board");
  // seletores de modo
  const opts = el("div", "bingo-opts");
  const chipRow = (title, options, currentVal, onPick) => {
    const row = el("div", "bingo-opt-row");
    row.appendChild(el("span", "bingo-opt-title", title));
    options.forEach(([val, text]) => {
      const b = el("button", "bingo-chip-btn" + (String(val) === String(currentVal) ? " active" : ""), text);
      b.type = "button";
      b.addEventListener("click", () => { onPick(val); savePrefs(); startGame("bingo", level); });
      row.appendChild(b);
    });
    opts.appendChild(row);
  };
  chipRow("Modo", [["numeros","123 Números"],["simbolos","★ Símbolos"],["desenhos","✿ Desenhos"],["misto","✦ Misto"]],
    prefs.mode, (v) => { prefs.mode = v; });
  chipRow("Gatinhos", [[1,"1 🐾"],[2,"2 🐾"],[3,"3 🐾"],[4,"4 🐾"]], prefs.cats, (v) => { prefs.cats = v; });
  chipRow("Minhas cartelas", [[1,"1"],[2,"2"],[3,"3"]], prefs.cards, (v) => { prefs.cards = v; });
  chipRow("Cartela", [[false,"Normal"],[true,"Grandinha"]], prefs.big, (v) => { prefs.big = v; });
  board.appendChild(opts);

  const ballEl = el("div", "bingo-ball", "?");
  board.appendChild(ballEl);
  const goalEl = el("p", "bingo-goal", `Meta: ${goalText}`);
  board.appendChild(goalEl);
  const drawBtn = el("button", "btn btn-primary", "Sortear bolinha ●");
  drawBtn.type = "button";
  drawBtn.style.cssText = "display:block;margin:10px auto 6px";
  board.appendChild(drawBtn);
  const autoBtn = el("button", "btn", "▶ Sortear sozinho");
  autoBtn.type = "button";
  autoBtn.style.cssText = "display:block;margin:0 auto 12px";
  board.appendChild(autoBtn);

  const myGrids = [];
  const cardsRow = el("div", "bingo-cards-row n" + data.cards.length);
  board.appendChild(cardsRow);
  data.cards.forEach((card, ci) => {
    const wrap = el("div", "bingo-card-wrap");
    cardsRow.appendChild(wrap);
    if (data.cards.length > 1) wrap.appendChild(el("p", "bingo-card-title", `Minha cartela ${ci + 1}`));
    if (prefs.mode === "numeros") {
      const head = el("div", "bingo-head" + (prefs.big ? " big" : ""));
      "BINGO".split("").forEach((ch) => head.appendChild(el("span", null, ch)));
      wrap.appendChild(head);
    }
    const grid = el("div", "bingo-grid" + (prefs.big ? " big" : ""));
    wrap.appendChild(grid);
    const cells = [];
    card.forEach((item, i) => {
      const cell = el("button", "bingo-cell" + (i === 12 ? " free marked" : ""), i === 12 ? "★" : item);
      if (i !== 12 && SYMBOL_COLORS[item]) cell.style.color = SYMBOL_COLORS[item];
      cell.type = "button";
      cell.addEventListener("click", () => tapCell(ci, i));
      cells.push(cell); grid.appendChild(cell);
    });
    myGrids.push(cells);
  });
  $("boardWrap").appendChild(board);

  const catPanels = data.catCards.map((card, ci) => {
    const panel = el("div", "panel");
    panel.appendChild(el("h4", null, data.catCards.length > 1 ? `Cartela do gatinho ${ci + 1} 🐾` : "Cartela do gatinho 🐾"));
    const grid = el("div", "bingo-cat-grid");
    panel.appendChild(grid);
    const status = el("p", "bingo-cat-status", "Esperando a primeira bolinha…");
    panel.appendChild(status);
    $("side").appendChild(panel);
    const cells = card.map((item, i) => {
      const cell = el("span", "bingo-cat-cell" + (i === 12 ? " free marked" : ""), i === 12 ? "★" : item);
      if (i !== 12 && SYMBOL_COLORS[item]) cell.style.color = SYMBOL_COLORS[item];
      grid.appendChild(cell);
      return cell;
    });
    return { cells, status };
  });
  const histPanel = el("div", "panel");
  histPanel.appendChild(el("h4", null, "Bolinhas que já saíram"));
  const histEl = el("div", "bingo-history");
  histPanel.appendChild(histEl);
  $("side").appendChild(histPanel);

  const markedByCalled = (card) => {
    const set = new Set([12]);
    card.forEach((item, i) => { if (i !== 12 && called.includes(item)) set.add(i); });
    return set;
  };
  const cardDone = (set) => data.goal >= 24 ? set.size >= 25 : bingoLines(set).length >= data.goal;

  function paint() {
    data.cards.forEach((card, ci) => {
      const lines = bingoLines(myMarked[ci]);
      const inLine = new Set(lines.flat());
      myGrids[ci].forEach((cell, i) => {
        cell.classList.toggle("marked", myMarked[ci].has(i));
        cell.classList.toggle("in-line", inLine.has(i) && i !== 12);
        cell.classList.toggle("called", i !== 12 && called.includes(card[i]) && !myMarked[ci].has(i));
      });
    });
    const last = called[called.length - 1];
    ballEl.textContent = last ? label(last) : "?";
    ballEl.classList.toggle("has-ball", !!last);
    ballEl.classList.toggle("small-text", !!last && label(last).length > 2);
    const myLines = Math.max(...myMarked.map((set) => bingoLines(set).length));
    goalEl.textContent = `Meta: ${goalText} · suas linhas: ${myLines} · bolinhas: ${called.length}`;
    histEl.innerHTML = called.length
      ? [...called].reverse().map((n) => `<span class="bingo-chip">${label(n)}</span>`).join("")
      : "<p>Nenhuma ainda. Toque em Sortear!</p>";
    drawBtn.disabled = over;
    data.catCards.forEach((card, ci) => {
      const set = markedByCalled(card);
      const lines = bingoLines(set);
      const inLine = new Set(lines.flat());
      catPanels[ci].cells.forEach((cell, i) => {
        cell.classList.toggle("marked", set.has(i));
        cell.classList.toggle("in-line", inLine.has(i) && i !== 12);
      });
      catPanels[ci].status.textContent = data.goal >= 24
        ? `${set.size - 1} de 24 marcados`
        : `${lines.length} linha(s) pronta(s)`;
    });
  }
  function stopAuto() {
    if (autoId) { clearInterval(autoId); autoId = null; autoBtn.textContent = "▶ Sortear sozinho"; }
  }
  function draw() {
    if (over || current.won) return;
    if (called.length >= data.balls.length) { stopAuto(); return; }
    const item = data.balls[called.length];
    called.push(item);
    const mine = data.cards.some((card) => card.includes(item));
    setMessage(mine ? `Saiu ${label(item)}! Está na sua cartela — toca nele ●`
                    : `Saiu ${label(item)}. Não está na sua cartela… próxima!`,
               mine ? "good" : "");
    paint();
    const catWon = data.catCards.some((card) => cardDone(markedByCalled(card)));
    const iCanWin = data.cards.some((card) => cardDone(markedByCalled(card)));
    if (catWon && !iCanWin && !over) {
      over = true; stopAuto(); paint();
      loseGame("Um gatinho completou primeiro desta vez! 🐾", "BINGO do gatinho!");
    } else if (iCanWin && !over) {
      setMessage("Sua cartela já fechou a meta — marca os itens pra gritar BINGO! ★", "good");
    }
  }
  function tapCell(ci, i) {
    if (over || current.won || i === 12) return;
    const item = data.cards[ci][i];
    if (myMarked[ci].has(i)) { myMarked[ci].delete(i); paint(); return; }
    if (!called.includes(item)) {
      setMessage(`${label(item)} ainda não saiu — espera a bolinha dele ♡`, "bad");
      const cell = myGrids[ci][i];
      cell.classList.remove("pulse"); void cell.offsetWidth; cell.classList.add("pulse");
      return;
    }
    myMarked[ci].add(i);
    if (cardDone(myMarked[ci]) && !over) {
      over = true; stopAuto(); paint();
      winGame(`BINGO! Você completou ${goalText} com ${called.length} bolinhas e venceu ${data.catCards.length > 1 ? "os gatinhos" : "o gatinho"}! ●★`);
      return;
    }
    setMessage("Marcado! ●", "good");
    paint();
  }
  drawBtn.addEventListener("click", draw);
  autoBtn.addEventListener("click", () => {
    if (autoId) { stopAuto(); return; }
    autoBtn.textContent = "⏸ Pausar sorteio";
    draw();
    autoId = setInterval(draw, 2200);
  });
  current.api = {
    check() {
      const missing = [];
      data.cards.forEach((card, ci) => card.forEach((item, i) => {
        if (i !== 12 && called.includes(item) && !myMarked[ci].has(i)) missing.push(label(item));
      }));
      setMessage(missing.length ? `Você esqueceu de marcar: ${[...new Set(missing)].join(", ")} ●`
                                : "Tudo marcado! ★", missing.length ? "bad" : "good");
    },
    hint() {
      for (let ci = 0; ci < data.cards.length; ci++) {
        const i = data.cards[ci].findIndex((item, idx) =>
          idx !== 12 && called.includes(item) && !myMarked[ci].has(idx));
        if (i >= 0) {
          const cell = myGrids[ci][i];
          cell.classList.remove("pulse"); void cell.offsetWidth; cell.classList.add("pulse");
          setMessage(`Diquinha: ${label(data.cards[ci][i])} já saiu e está piscando na cartela ●`);
          return;
        }
      }
      setMessage("Diquinha: sorteia a próxima bolinha e fica de olho na cartela ♡");
    },
    erase() { stopAuto(); setMessage("Sorteio pausado ♡"); },
  };
  paint();
};


/* ---------- Adedonha ---------- */
const PAW_SVG = '<svg class="paw-svg" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.5" rx="5.2" ry="4.4"/><ellipse cx="4.6" cy="10.5" rx="2.1" ry="2.8" transform="rotate(-18 4.6 10.5)"/><ellipse cx="8.6" cy="6.8" rx="2.2" ry="3" transform="rotate(-6 8.6 6.8)"/><ellipse cx="15.4" cy="6.8" rx="2.2" ry="3" transform="rotate(6 15.4 6.8)"/><ellipse cx="19.4" cy="10.5" rx="2.1" ry="2.8" transform="rotate(18 19.4 10.5)"/></svg>';
BUILDERS.adedonha = function (level) {
  const data = generateAdedonha(level);
  const cfg = ADEDONHA_CONFIG[level];
  const ritmoAtual = localStorage.getItem("gatexAdedonhaRitmo") === "competitivo" ? "competitivo" : "normal";
  const competitivo = ritmoAtual === "competitivo";
  const plano = adedonhaGatoPlano(data, level, competitivo);
  let left = data.seconds, over = false, timerId = null, startedAt = null, warned = false;
  const dicas = data.temas.map(() => false);
  const board = el("div", "adedonha-board");
  const tudoEl = el("div", "adedonha-tudo", "SORTEANDO A LETRA…");
  board.appendChild(tudoEl);
  const top = el("div", "adedonha-top");
  const letterEl = el("div", "adedonha-letter spinning", "?");
  top.appendChild(letterEl);
  board.appendChild(top);
  // barra de tempo ◷ Ns + X de N temas
  const timeRow = el("div", "adedonha-time-row");
  const clock = el("span", "adedonha-clock", `◷ ${left}s`);
  const countEl = el("span", "adedonha-count", `0 de ${data.temas.length} temas`);
  timeRow.appendChild(clock); timeRow.appendChild(countEl);
  board.appendChild(timeRow);
  const timeBar = el("div", "adedonha-timebar");
  const timeFill = el("div", "adedonha-timefill");
  timeFill.style.width = "100%";
  timeBar.appendChild(timeFill); board.appendChild(timeBar);
  // seletor de ritmo
  function ritmoSelector(onPick) {
    const row = el("div", "adedonha-ritmo");
    row.appendChild(el("span", null, "Ritmo do gatinho:"));
    [["normal", "♡ Normal"], ["competitivo", "» Competitivo"]].forEach(([id, label]) => {
      const b = el("button", "adedonha-ritmo-btn" + (ritmoAtual === id ? " active" : ""), label);
      b.type = "button"; b.setAttribute("aria-pressed", ritmoAtual === id ? "true" : "false");
      b.addEventListener("click", () => onPick(id));
      row.appendChild(b);
    });
    return row;
  }
  board.appendChild(ritmoSelector((id) => {
    localStorage.setItem("gatexAdedonhaRitmo", id);
    startGame("adedonha", level);
  }));
  // barrinha do gatinho só no competitivo
  let catPaws = null, catCount = null, catFill = null, catWarn = null;
  if (competitivo) {
    const wrap = el("div", "adedonha-catbar-wrap");
    const head = el("div", "adedonha-cat-head");
    head.appendChild(el("span", "adedonha-cat-label", "Gatinho correndo »»"));
    catPaws = el("span", "adedonha-cat-paws");
    catPaws.innerHTML = data.temas.map(() => `<span class="paw-off">${PAW_SVG}</span>`).join("");
    head.appendChild(catPaws);
    catCount = el("span", "adedonha-cat-count", `0 de ${data.temas.length}`);
    head.appendChild(catCount);
    wrap.appendChild(head);
    const bar = el("div", "adedonha-catbar");
    catFill = el("div", "adedonha-catfill"); bar.appendChild(catFill); wrap.appendChild(bar);
    catWarn = el("div", "adedonha-cat-warn", "");
    wrap.appendChild(catWarn);
    board.appendChild(wrap);
  }
  const rows = el("div", "adedonha-rows");
  board.appendChild(rows);
  const inputs = [], marks = [], msgs = [];
  data.temas.forEach((tema, ix) => {
    const row = el("label", "adedonha-row reveal-hidden");
    row.appendChild(el("span", "adedonha-tema", `${ix + 1}. ${tema}`));
    const input = el("input", "adedonha-input");
    input.type = "text"; input.placeholder = `Começando com ${data.letter}...`;
    input.autocomplete = "off"; input.disabled = true;
    row.appendChild(input);
    const mark = el("span", "adedonha-mark", "");
    row.appendChild(mark);
    const msg = el("span", "adedonha-msg", "");
    row.appendChild(msg);
    rows.appendChild(row);
    inputs.push(input); marks.push(mark); msgs.push(msg);
    input.addEventListener("input", () => { dicas[ix] = false; paintRow(ix); paintCount(); });
  });
  function paintRow(ix) {
    const v = inputs[ix].value, motivo = adedonhaMotivo(v, data.letter, data.temas[ix]);
    const ok = !motivo;
    marks[ix].textContent = v.trim() ? (ok ? "✓" : "✕") : "";
    marks[ix].className = "adedonha-mark " + (ok ? "ok" : "bad");
    msgs[ix].textContent = v.trim() && !ok ? motivo : (dicas[ix] && ok ? "com diquinha — vale 5 pts" : "");
    inputs[ix].closest(".adedonha-row").classList.toggle("filled", ok);
    inputs[ix].closest(".adedonha-row").classList.toggle("invalid", !!v.trim() && !ok);
  }
  function validCount() {
    const seen = new Set(); let n = 0;
    inputs.forEach((inp, ix) => {
      if (adedonhaMotivo(inp.value, data.letter, data.temas[ix])) return;
      const k = adedonhaNorm(inp.value); if (seen.has(k)) return; seen.add(k); n++;
    });
    return n;
  }
  function paintCount() { countEl.textContent = `${validCount()} de ${data.temas.length} temas`; }
  const stopBtn = el("button", "btn adedonha-stop", "STOP!");
  stopBtn.type = "button"; stopBtn.disabled = true;
  board.appendChild(stopBtn);
  $("boardWrap").appendChild(board);
  const side = el("div", "panel");
  side.appendChild(el("h4", null, "Como pontua"));
  side.appendChild(el("p", null, "Resposta só sua: 10 pontos. Igual à do gatinho ou com diquinha: 5. Em branco ou inválida: 0. Quem fizer mais pontos ganha — empate é seu!"));
  $("side").appendChild(side);

  function gatoRespondidos() {
    if (!competitivo) return plano.tenta;
    if (!startedAt) return 0;
    const elapsed = (Date.now() - startedAt) / 1000;
    return Math.min(data.temas.length, Math.floor(elapsed / cfg.gatoRitmo));
  }
  function finish(byKitty) {
    if (over) return;
    over = true; clearInterval(timerId);
    inputs.forEach((i) => { i.disabled = true; });
    stopBtn.disabled = true;
    const respondidos = byKitty && competitivo ? data.temas.length : gatoRespondidos();
    const gato = adedonhaGatoRespostas(data, level, competitivo, respondidos, plano);
    const placar = adedonhaPontuar(inputs.map((i) => i.value), gato, data.letter, data.temas, dicas);
    const conf = el("div", "adedonha-confere");
    conf.appendChild(el("div", "adedonha-selo", byKitty ? "O gatinho gritou STOP primeiro!" : "Você gritou STOP!"));
    conf.appendChild(el("div", "adedonha-placar", `Você ${placar.voce} × ${placar.gatinho} Gatinho`));
    placar.linhas.forEach((l, ix) => {
      const card = el("div", "adedonha-confere-card");
      card.appendChild(el("div", "adedonha-confere-tema", `${ix + 1}. ${l.tema}`));
      const voce = el("div", "adedonha-confere-linha");
      const resp = el("span", l.motivo ? "adedonha-riscada" : "", `Você: ${l.resposta.trim() || "—"}`);
      voce.appendChild(resp);
      voce.appendChild(el("span", "adedonha-pts pts-" + l.ptsVoce, `${l.ptsVoce} pts`));
      card.appendChild(voce);
      if (l.motivo) card.appendChild(el("div", "adedonha-motivo", l.motivo));
      else if (l.igual) card.appendChild(el("div", "adedonha-motivo", "igual ao gatinho"));
      else if (l.comDica) card.appendChild(el("div", "adedonha-motivo", "com diquinha"));
      const gat = el("div", "adedonha-confere-linha");
      const branco = ADEDONHA_BRANCO_GATO[ix % ADEDONHA_BRANCO_GATO.length];
      const gResp = l.gato ? `Gatinho: ${l.gato}` : `Gatinho: ${branco}`;
      gat.appendChild(el("span", l.gato && l.gatoMotivo ? "adedonha-riscada" : "", gResp));
      gat.appendChild(el("span", "adedonha-pts pts-" + l.ptsGato, `${l.ptsGato} pts`));
      card.appendChild(gat);
      if (l.gato && l.gatoMotivo) card.appendChild(el("div", "adedonha-motivo", l.gatoMotivo));
      conf.appendChild(card);
    });
    conf.appendChild(ritmoSelector((id) => {
      localStorage.setItem("gatexAdedonhaRitmo", id);
      conf.querySelectorAll(".adedonha-ritmo-btn").forEach((b) => b.classList.toggle("active", b.textContent.includes(id === "normal" ? "Normal" : "Competitivo")));
      setMessage("Ritmo guardado pra próxima partida ♡");
    }));
    const continuar = el("button", "btn adedonha-stop", "Continuar ★");
    continuar.type = "button";
    conf.appendChild(continuar);
    board.appendChild(conf);
    setMessage(byKitty ? "O gatinho gritou STOP! Conferindo…" : "STOP! Conferindo as respostas…", "good");
    conf.scrollIntoView({ behavior: "smooth", block: "center" });
    continuar.addEventListener("click", () => {
      const texto = `Placar: você ${placar.voce} × ${placar.gatinho} gatinho, com a letra ${data.letter}.`;
      if (placar.venceu) winGame(texto + (placar.voce === placar.gatinho ? " Empate é seu!" : ""));
      else loseGame("O gatinho fez mais pontos desta vez.", texto);
    });
  }
  stopBtn.addEventListener("click", () => {
    if (over) return;
    if (!competitivo && !warned) {
      const faltam = inputs.filter((inp, ix) => adedonhaMotivo(inp.value, data.letter, data.temas[ix])).length;
      if (faltam > 0) {
        warned = true;
        setMessage(`Tem ${faltam} tema(s) em branco ou inválido — aperta STOP de novo pra confirmar mesmo assim.`, "bad");
        inputs.forEach((_, ix) => paintRow(ix));
        return;
      }
    }
    finish(false);
  });
  function tick() {
    if (over || current.won) { clearInterval(timerId); return; }
    const elapsed = (Date.now() - startedAt) / 1000;
    left = Math.max(0, Math.ceil(data.seconds - elapsed));
    clock.textContent = `◷ ${left}s`;
    clock.classList.toggle("urgent", left <= 10);
    timeFill.style.width = `${Math.max(0, (left / data.seconds) * 100)}%`;
    if (competitivo) {
      const feitas = gatoRespondidos();
      catPaws.innerHTML = data.temas.map((_, i) => `<span class="${i < feitas ? "paw-on" : "paw-off"}">${PAW_SVG}</span>`).join("");
      catCount.textContent = `${feitas} de ${data.temas.length}`;
      catFill.style.width = `${(feitas / data.temas.length) * 100}%`;
      catWarn.textContent = feitas >= data.temas.length - 1 ? "Ele está quase terminando — grita STOP!" : "";
      if (feitas >= data.temas.length) { finish(true); return; }
    }
    if (left <= 0) finish(true);
  }
  // animação do sorteio: letra desacelerando na bolinha + temas um a um
  const LETRAS = cfg.letras.split("");
  let spins = 0;
  setMessage("Sorteando a letra e os temas…");
  (function spin() {
    letterEl.textContent = LETRAS[Math.floor(Math.random() * LETRAS.length)];
    spins++;
    if (spins >= 18) {
      letterEl.textContent = data.letter;
      letterEl.classList.remove("spinning"); letterEl.classList.add("landed");
      tudoEl.textContent = `TUDO COM A LETRA ${data.letter}!`;
      const rowEls = rows.querySelectorAll(".adedonha-row");
      rowEls.forEach((row, i) => setTimeout(() => {
        row.classList.remove("reveal-hidden"); row.classList.add("reveal");
        if (i === rowEls.length - 1) {
          inputs.forEach((inp) => { inp.disabled = false; });
          stopBtn.disabled = false;
          setMessage(`Letra ${data.letter}! Valendo!`, "good");
          startedAt = Date.now();
          timerId = setInterval(tick, 250); tick();
          if (inputs[0]) inputs[0].focus();
        }
      }, 220 * (i + 1)));
      return;
    }
    setTimeout(spin, 45 + spins * spins * 1.6); // desacelera
  })();
  current.api = {
    check() {
      inputs.forEach((_, ix) => paintRow(ix)); paintCount();
      const n = validCount();
      setMessage(`${n} de ${data.temas.length} temas válidos com a letra ${data.letter}`,
                 n === data.temas.length ? "good" : "");
    },
    hint() {
      const ix = inputs.findIndex((inp, i) => adedonhaMotivo(inp.value, data.letter, data.temas[i]));
      if (ix < 0) { setMessage("Tudo preenchido — aperta STOP!"); return; }
      const usadas = inputs.map((i) => i.value).concat(Object.values(plano.respostas));
      const resp = adedonhaRespostaBanco(data.temas[ix], data.letter, usadas);
      if (!resp) { inputs[ix].focus(); setMessage(`Diquinha: pensa em algo com ${data.letter} pra “${data.temas[ix]}” ♡`); return; }
      inputs[ix].value = resp; dicas[ix] = true;
      paintRow(ix); paintCount();
      setMessage(`Diquinha preenchida em “${data.temas[ix]}” — vale 5 pts ♡`);
    },
    erase() { inputs.forEach((inp, ix) => { inp.value = ""; dicas[ix] = false; paintRow(ix); }); paintCount(); },
  };
};

/* ================= ligação da interface ================= */
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    loadProgress();
    renderHome();
    $("backBtn").addEventListener("click", goHome);
    $("newBtn").addEventListener("click", () => startGame(current.game, current.level));
    $("checkBtn").addEventListener("click", () => current && current.api && current.api.check());
    $("hintBtn").addEventListener("click", () => current && current.api && current.api.hint());
    $("eraseBtn").addEventListener("click", () => current && current.api && current.api.erase && current.api.erase());
    document.querySelectorAll(".level-btn").forEach((b) =>
      b.addEventListener("click", () => startGame(current.game, b.dataset.level)));
    $("winAgain").addEventListener("click", () => {
      $("winOverlay").classList.add("hidden");
      startGame(current.game, current.level);
    });
    $("winNext").addEventListener("click", () => {
      const next = LEVELS[LEVELS.indexOf(current.level) + 1];
      if (!next) return;
      $("winOverlay").classList.add("hidden");
      startGame(current.game, next);
    });
    $("winHome").addEventListener("click", goHome);
    document.addEventListener("keydown", (e) => {
      if (!current || !current.api || !current.api.key) return;
      if ($("gameScreen").classList.contains("hidden")) return;
      const ch = stripAccents(e.key);
      if (/^[A-Z0-9]$/.test(ch)) current.api.key(ch);
      else if (e.key === "Backspace") { e.preventDefault(); current.api.key(""); }
    });
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").catch(() => { /* funciona sem ele também */ });
    }
  });
}

/* ================= Ache as Diferenças ================= */
const DIFF_SCENES = [
  { name: "Casinha do gatinho", sky: "#cfe8ff", ground: "#bfe3b4", main: "#f6c9d8", roof: "#b565a7", accent: "#7c3aed" },
  { name: "Praia fofinha", sky: "#bfeaff", ground: "#ffe9b8", main: "#ffd1a9", roof: "#e07840", accent: "#2a9d8f" },
  { name: "Jardim lilás", sky: "#e6dcff", ground: "#c8ecc0", main: "#ffe3f1", roof: "#8062a5", accent: "#e05a8a" },
  { name: "Noite estrelada", sky: "#3b2d63", ground: "#5b4a8a", main: "#8f7cc2", roof: "#ffd166", accent: "#ffe9a8" },
  { name: "Festa no quintal", sky: "#ffe3f1", ground: "#d8f3c5", main: "#fff1c9", roof: "#e05a8a", accent: "#7c3aed" },
  { name: "Café da manhã", sky: "#fff3d6", ground: "#f6d8b8", main: "#ffe9ec", roof: "#c97b4a", accent: "#e05a8a" },
  { name: "Biblioteca mágica", sky: "#e8ddff", ground: "#cbb8e8", main: "#f3e8ff", roof: "#5b4a8a", accent: "#ffd166" },
  { name: "Piquenique no parque", sky: "#d8f7ff", ground: "#b8e986", main: "#fff8e1", roof: "#e63946", accent: "#2a9d8f" },
  { name: "Aquário encantado", sky: "#bde0fe", ground: "#a2d2ff", main: "#e0fbfc", roof: "#4361ee", accent: "#ff8fab" },
  { name: "Neve e chocolate", sky: "#dff4ff", ground: "#ffffff", main: "#f6e3d4", roof: "#a9714b", accent: "#c2517a" },
];
const DIFF_PHOTOS = [{"name": "Viagem de carro", "img": ["img/diff1-a.jpg", "img/diff1-b.jpg"], "spots": [[64.2, 37.5, 8.8], [61.8, 66.3, 7.5], [25.2, 74.9, 6.9], [81.7, 88.9, 6.2], [5.0, 76.4, 5.7], [36.1, 46.4, 5.7], [15.9, 9.6, 5.7], [50.7, 41.3, 5.4], [36.0, 13.4, 5.0], [23.9, 55.1, 4.4], [90.3, 30.6, 4.2], [43.0, 90.6, 4.0]]}, {"name": "Casa da vovó", "img": ["img/diff2-a.jpg", "img/diff2-b.jpg"], "spots": [[17.5, 19.3, 11.0], [34.3, 83.4, 9.8], [7.2, 68.6, 9.5], [57.8, 57.2, 9.0], [40.2, 32.5, 8.7], [86.0, 60.2, 8.3], [55.6, 84.3, 6.4], [90.0, 15.9, 6.1], [75.0, 77.6, 5.6], [65.3, 16.3, 5.3], [94.1, 62.7, 5.1], [54.5, 21.0, 5.0]]}, {"name": "Almoço nas alturas", "img": ["img/diff3-a.jpg", "img/diff3-b.jpg"], "spots": [[18.5, 80.0, 7.6], [72.5, 15.4, 7.6], [91.8, 21.6, 7.4], [92.9, 63.5, 6.4], [14.6, 12.2, 5.9], [68.4, 88.5, 5.8], [32.2, 53.4, 5.3], [49.2, 87.3, 5.2], [69.6, 56.4, 4.4], [14.6, 38.8, 4.0], [74.9, 43.8, 4.0]]}, {"name": "Natal na rua", "img": ["img/diff4-a.jpg", "img/diff4-b.jpg"], "spots": [[70.0, 49.3, 11.0], [90.3, 31.1, 9.4], [33.6, 22.5, 8.5], [13.9, 11.0, 7.5], [56.6, 20.7, 6.9], [10.4, 83.1, 6.3], [46.7, 49.2, 6.0], [29.2, 89.2, 5.7], [35.4, 58.8, 5.6], [87.4, 9.7, 5.1], [69.0, 17.5, 5.0], [62.4, 28.7, 5.0], [5.2, 68.4, 4.8], [19.0, 69.8, 4.6], [61.3, 10.1, 4.5], [7.1, 27.6, 4.4], [34.2, 13.0, 4.4], [92.6, 44.8, 4.3], [67.7, 82.6, 4.3], [53.6, 38.7, 4.1], [69.9, 9.5, 4.1], [53.1, 8.8, 4.0], [83.7, 45.5, 4.0]]}, {"name": "Mel e abelhas", "img": ["img/diff5-a.jpg", "img/diff5-b.jpg"], "spots": [[32, 18, 9], [32, 55, 9], [58, 28, 8], [78, 62, 8], [44, 82, 8], [58, 48, 7], [12, 72, 7], [88, 20, 8]]}, {"name": "Sushi", "img": ["img/diff6-a.jpg", "img/diff6-b.jpg"], "spots": [[43.6, 70.1, 9.8], [63.4, 51.1, 8.4], [9.5, 34.2, 7.7], [48.2, 24.4, 7.2], [81.9, 15.6, 6.6], [26.0, 20.9, 6.3], [33.3, 44.8, 5.8], [88.4, 54.3, 4.9], [82.9, 89.7, 4.0], [12.0, 89.6, 4.0]]}, {"name": "Oficina de brinquedos", "img": ["img/diff7-a.jpg", "img/diff7-b.jpg"], "spots": [[18, 18, 9], [28, 22, 8], [48, 38, 9], [14, 72, 9], [86, 68, 8], [92, 88, 7], [62, 62, 9], [78, 18, 8]]}, {"name": "Cozinha do gatinho", "img": ["img/diff8-a.jpg", "img/diff8-b.jpg"], "spots": [[91.6, 61.9, 8.4], [35.2, 57.6, 6.8], [59.5, 88.1, 6.5], [18.7, 19.5, 5.4], [40.3, 11.7, 5.4], [75.0, 73.6, 5.3], [19.4, 89.5, 4.6], [7.8, 39.7, 4.3], [6.5, 32.3, 4.3], [56.1, 10.8, 4.2], [77.4, 13.2, 4.1], [11.6, 65.3, 4.0]]}];
function diffSceneSVG(scene, variant, active) {
  const d = (i) => active.includes(i);
  const alt = (i, a, b) => (variant === 1 && d(i) ? b : a);
  const show = (i) => !(variant === 1 && d(i));
  const extra = (i) => variant === 1 && d(i);
  return `<svg viewBox="0 0 200 150" class="diff-svg" role="img" aria-label="${scene.name}">
  <rect width="200" height="150" fill="${scene.sky}"/>
  <rect y="112" width="200" height="38" fill="${scene.ground}"/>
  <circle cx="28" cy="26" r="${alt(0, 13, 9)}" fill="${alt(0, "#ffd166", "#ffb3c9")}"/>
  <ellipse cx="72" cy="24" rx="20" ry="9" fill="#ffffff" opacity=".92"/>
  <ellipse cx="88" cy="20" rx="14" ry="8" fill="#ffffff" opacity=".92"/>
  ${show(1) ? '<ellipse cx="158" cy="28" rx="18" ry="8" fill="#ffffff" opacity=".9"/>' : ""}
  ${extra(2) ? '<text x="178" y="22" font-size="16" fill="#ffd166">★</text>' : ""}
  <rect x="62" y="62" width="76" height="54" rx="6" fill="${scene.main}"/>
  <polygon points="54,64 100,34 146,64" fill="${alt(3, scene.roof, scene.accent)}"/>
  <rect x="92" y="88" width="18" height="28" rx="8" fill="${alt(4, "#8a5a3b", "#5b8e7d")}"/>
  <circle cx="106" cy="102" r="2" fill="#ffd166"/>
  <rect x="70" y="74" width="16" height="16" rx="3" fill="${alt(5, "#bfeaff", "#ffe9a8")}"/>
  <line x1="78" y1="74" x2="78" y2="90" stroke="#ffffff" stroke-width="2"/>
  ${show(6) ? '<rect x="116" y="74" width="16" height="16" rx="3" fill="#bfeaff"/><line x1="124" y1="74" x2="124" y2="90" stroke="#ffffff" stroke-width="2"/>' : ""}
  <rect x="126" y="42" width="10" height="18" fill="#b08968"/>
  ${show(7) ? '<circle cx="131" cy="36" r="5" fill="#ffffff" opacity=".85"/><circle cx="138" cy="30" r="4" fill="#ffffff" opacity=".7"/>' : ""}
  <rect x="28" y="86" width="7" height="30" fill="#8a5a3b"/>
  <circle cx="31" cy="72" r="20" fill="${alt(8, "#5da85f", "#7fb069")}"/>
  <circle cx="20" cy="80" r="12" fill="#6fbf73"/><circle cx="43" cy="80" r="12" fill="#6fbf73"/>
  ${show(9) ? '<circle cx="26" cy="66" r="3.5" fill="#e63946"/><circle cx="38" cy="76" r="3.5" fill="#e63946"/><circle cx="30" cy="84" r="3.5" fill="#e63946"/>' : ""}
  <g>
    <ellipse cx="164" cy="122" rx="15" ry="10" fill="#ffffff"/>
    <circle cx="176" cy="112" r="9" fill="#ffffff"/>
    <polygon points="170,106 172,98 176,104" fill="#ffffff"/><polygon points="178,104 183,98 184,107" fill="#ffffff"/>
    <circle cx="173" cy="111" r="1.6" fill="#333"/><circle cx="180" cy="111" r="1.6" fill="#333"/>
    <path d="M176 115 q2 2 4 0" stroke="#e05a8a" fill="none" stroke-width="1.6"/>
    ${show(10) ? '<path d="M169 103 q7 -6 14 0 l-2 5 q-5 -3 -10 0z" fill="#e05a8a"/>' : ""}
  </g>
  ${[18,52,84,118,150,186].map((x,i)=>`<g><line x1="${x}" y1="142" x2="${x}" y2="132" stroke="#3e8e4f" stroke-width="2"/><circle cx="${x}" cy="129" r="4" fill="${i===2?alt(11,"#ff8fab","#ffd166"):["#ff8fab","#c77dff","#ffd166","#ff8fab","#7bdff2","#c77dff"][i]}"/></g>`).join("")}
  ${extra(12) ? '<ellipse cx="52" cy="122" rx="10" ry="6" fill="#ffd6a5"/><circle cx="60" cy="117" r="5" fill="#ffd6a5"/>' : ""}
  ${show(13) ? '<path d="M150 58 q6 -6 12 0 q6 -6 12 0" stroke="#5b4a8a" fill="none" stroke-width="2.4" stroke-linecap="round"/>' : ""}
  <rect x="0" y="146" width="200" height="4" fill="${scene.accent}" opacity=".35"/>
  </svg>`;
}
const DIFF_SPOTS = [
  [28,26,17],[158,28,18],[182,18,15],[100,46,24],[101,102,15],[78,82,14],[124,82,14],
  [134,33,14],[31,72,23],[31,75,17],[176,104,15],[84,131,13],[55,120,16],[162,56,16],
];
BUILDERS.diferencas = function (level) {
  const cfg = { mfacil: [5,5], facil: [5,3], medio: [7,3], dificil: [10,3], expert: [10,2] }[level];
  const usePhoto = Math.random() < 0.75;
  const scene = usePhoto ? choiceFresh("diferencasFoto", DIFF_PHOTOS) : choiceFresh("diferencas", DIFF_SCENES);
  const spots = usePhoto ? scene.spots.map(([x,y,r]) => [x*2, y*1.5, r*2]) : DIFF_SPOTS;
  const active = usePhoto ? spots.map((_, i) => i) : shuffle(DIFF_SPOTS.map((_, i) => i)).slice(0, cfg[0]);
  const target = Math.min(cfg[0], active.length);
  const found = new Set(); let errors = 0, over = false;
  const wrap = el("div", "diff-wrap");
  const status = el("p", "diff-status");
  const pair = el("div", "diff-pair");
  const panels = [0,1].map((v) => {
    const p = el("div", "diff-panel");
    p.innerHTML = usePhoto ? `<img class="diff-img" src="${scene.img[v]}" alt="${scene.name}">` : diffSceneSVG(scene, v, active);
    const marks = el("div", "diff-marks"); p.appendChild(marks);
    p.addEventListener("click", (ev) => {
      if (over) return;
      const r = p.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width * 200;
      const y = (ev.clientY - r.top) / r.height * 150;
      const hit = active.find((i) => !found.has(i) &&
        Math.hypot(x - spots[i][0], y - spots[i][1]) <= spots[i][2] + 6);
      if (hit != null) {
        found.add(hit); paint();
        if (found.size >= target) {
          over = true;
          winGame(`Você achou ${target} diferenças de “${scene.name}” com ${errors} erro(s)! Pontuação: ${Math.max(0, target * 100 - errors * 30)} pontos ★`);
        } else setMessage(`Achou! ${found.size} de ${target} ♡`);
      } else {
        errors++; paint();
        if (errors >= cfg[1]) {
          over = true; reveal();
          loseGame(`Foram ${errors} erros — partida encerrada. Você achou ${found.size} de ${target}. As diferenças que faltavam estão circuladas em rosa. Tenta de novo? ♡`);
        } else setMessage(`Ops, ali não tem diferença. Erros: ${errors} de ${cfg[1]} ✕`, "warn");
      }
    });
    pair.appendChild(p);
    return { p, marks };
  });
  function mark(i, cls) {
    panels.forEach(({ marks }) => {
      const m = el("span", "diff-mark " + cls);
      m.style.left = (spots[i][0] / 200 * 100) + "%";
      m.style.top = (spots[i][1] / 150 * 100) + "%";
      m.style.width = (spots[i][2] * 2 / 200 * 100) + "%";
      m.style.aspectRatio = "1";
      marks.appendChild(m);
    });
  }
  function reveal() { active.filter((i) => !found.has(i)).forEach((i) => mark(i, "missed")); }
  function paint() {
    status.textContent = `${scene.name} · Diferenças: ${found.size} de ${target} · Erros: ${"✕".repeat(errors)}${"♡".repeat(Math.max(0, cfg[1] - errors))}`;
    panels.forEach(({ marks }) => { marks.innerHTML = ""; });
    found.forEach((i) => mark(i, "found"));
  }
  wrap.append(status, pair);
  $("boardWrap").appendChild(wrap);
  $("side").innerHTML = `<div class="side-card"><h3>Como olhar</h3><p>Toque numa diferença em qualquer uma das duas imagens. Acerto circula em roxo nas duas. Tocar onde não tem diferença conta erro — ${cfg[1]} erros encerram a partida.</p></div>`;
  paint();
  current.api = {
    check() { setMessage(`Você achou ${found.size} de ${target} diferenças · ${errors} erro(s). Faltam ${target - found.size} ♡`); },
    hint() {
      const left = active.filter((i) => !found.has(i));
      if (!left.length || over) return;
      const i = choice(left); mark(i, "hinted");
      setMessage("Diquinha: olha onde piscou em dourado ✦");
      setTimeout(paint, 1600);
    },
  };
};

/* ================= Desafios Mentais ================= */
const MENTAL_CATS = ["Misturado","Atenção","Lógica","Pegadinhas","Enigmas","Interpretação","Visual"];
/* [categoria, nível 1-5, pergunta, opções, índice certo, explicação] */
const MENTAL_BANK = [
["Atenção",1,"Quantas letras tem a palavra GATINHO?",["6","7","8","9"],1,"G-A-T-I-N-H-O: 7 letras."],
["Atenção",1,"Na frase “a gata dorme”, quantas vezes aparece a letra A?",["2","3","4","5"],2,"A gata dorme: a, g-a-t-a = 4 vezes."],
["Lógica",1,"Qual número completa: 2, 4, 6, 8, ___?",["9","10","11","12"],1,"Sobe de 2 em 2: 10."],
["Pegadinhas",1,"Um fazendeiro tem 17 ovelhas e todas, menos 9, fogem. Quantas ficam?",["8","9","17","0"],1,"“Todas, menos 9” = ficam 9."],
["Enigmas",1,"O que é, o que é: tem dentes mas não morde?",["Pente","Garfo","Cachorro","Serra"],0,"O pente tem dentes e não morde."],
["Interpretação",1,"Maria tem 3 irmãs. Cada irmã tem 1 irmão. Quantos irmãos Maria tem?",["1","2","3","4"],0,"É o mesmo irmão para todas: 1."],
["Visual",1,"Qual símbolo é diferente dos outros? ★ ★ ☆ ★",["Primeiro","Segundo","Terceiro","Quarto"],2,"O terceiro é ☆, vazado."],
["Atenção",2,"Quantos meses têm 28 dias?",["1","2","6","12"],3,"Todos os meses têm pelo menos 28 dias."],
["Lógica",2,"Se hoje é quarta, que dia será daqui a 10 dias?",["Sexta","Sábado","Domingo","Segunda"],1,"10 dias = 1 semana + 3: quarta + 3 = sábado."],
["Pegadinhas",2,"Quanto é metade de 2 + 2?",["2","3","4","1"],1,"Metade de 2 é 1; 1 + 2 = 3."],
["Enigmas",2,"Quanto mais você tira, maior eu fico. O que sou?",["Buraco","Bolo","Rio","Sombra"],0,"Tirar terra deixa o buraco maior."],
["Interpretação",2,"Um trem elétrico vai para o norte. Para onde vai a fumaça?",["Sul","Norte","Leste","Não tem fumaça"],3,"Trem elétrico não solta fumaça."],
["Visual",2,"Complete: ● ○ ● ○ ● ___",["●","○","■","▲"],1,"Alterna cheio e vazio: ○."],
["Atenção",2,"Na palavra PARALELEPÍPEDO, quantas letras E existem?",["2","3","4","5"],1,"Paral-E-l-E-píp-E-do: 3 letras E."],
["Lógica",3,"Qual completa: 1, 1, 2, 3, 5, 8, ___?",["11","12","13","15"],2,"Cada um soma os dois anteriores: 5+8=13."],
["Pegadinhas",3,"Um tijolo pesa 1 kg mais meio tijolo. Quanto pesa o tijolo?",["1 kg","1,5 kg","2 kg","2,5 kg"],2,"Se meio tijolo = 1 kg, o tijolo inteiro = 2 kg."],
["Enigmas",3,"Tenho cidades sem casas, rios sem água e florestas sem árvores. O que sou?",["Sonho","Mapa","Livro","Espelho"],1,"É um mapa."],
["Interpretação",3,"O pai de Ana tem 5 filhas: Nana, Nene, Nini, Nono e...?",["Nunu","Ana","Nana de novo","Maria"],1,"A quinta filha é a própria Ana."],
["Visual",3,"Quantos triângulos há num quadrado dividido pelas duas diagonais?",["4","6","8","5"],2,"4 pequenos + 4 formados por duas metades = 8."],
["Atenção",3,"Se você tem 3 maçãs e tira 2, com quantas fica?",["1","2","3","5"],1,"Você fica com as 2 que tirou."],
["Lógica",4,"Três gatos pegam três ratos em três minutos. Quanto tempo 100 gatos levam para pegar 100 ratos?",["100 min","3 min","30 min","1 min"],1,"Cada gato pega 1 rato em 3 minutos."],
["Pegadinhas",4,"Um relógio atrasa 5 min por hora. Em 12 horas, quanto atrasou?",["30 min","45 min","60 min","12 min"],2,"5 × 12 = 60 minutos."],
["Enigmas",4,"O que sobe e nunca desce?",["Fumaça","Idade","Balão","Sol"],1,"A idade só sobe."],
["Interpretação",4,"Numa corrida, você ultrapassa o segundo colocado. Em que posição fica?",["Primeiro","Segundo","Terceiro","Último"],1,"Você ocupa o lugar dele: segundo."],
["Visual",4,"Complete: ▲ △ ▲▲ △△ ▲▲▲ ___",["△△△","▲▲▲▲","△","▲"],0,"A quantidade cresce e alterna cheio/vazio: △△△."],
["Atenção",4,"Quantas letras tem o alfabeto português sem contar vogais?",["21","26","20","16"],0,"26 letras − 5 vogais = 21."],
["Lógica",5,"Se 5 máquinas fazem 5 peças em 5 minutos, quanto tempo 100 máquinas levam para 100 peças?",["100 min","5 min","20 min","1 min"],1,"Cada máquina faz 1 peça em 5 minutos."],
["Pegadinhas",5,"Um lago dobra de tamanho todo dia e cobre tudo em 48 dias. Em que dia cobre metade?",["24","36","47","46"],2,"No dia seguinte dobra e cobre tudo: dia 47."],
["Enigmas",5,"Quem me faz não me usa; quem me usa não me vê. O que sou?",["Caixão","Espelho","Relógio","Chave"],0,"O caixão, na charada clássica."],
["Interpretação",5,"Antes do Everest ser descoberto, qual era a montanha mais alta do mundo?",["K2","Everest","Aconcágua","Nenhuma"],1,"O Everest já era o mais alto, só não tinha sido descoberto."],
["Visual",5,"Numa fileira: ♡ ★ ♡ ★★ ♡ ★★★ ♡ ___",["★★★★","♡♡","★","♡"],0,"As estrelas crescem: 1, 2, 3, 4."],
["Atenção",5,"Quantos segundos há em 2 horas e meia?",["7500","9000","3600","7200"],1,"2,5 × 3600 = 9000 segundos."],
["Lógica",1,"Qual palavra não combina: maçã, banana, cenoura, uva?",["Maçã","Banana","Cenoura","Uva"],2,"Cenoura é legume; as outras são frutas."],
["Enigmas",1,"O que é que cai em pé e corre deitado?",["Chuva","Rio","Vento","Neve"],0,"A chuva cai em pé e corre deitada."],
["Pegadinhas",1,"Se um avião cai na fronteira, onde enterram os sobreviventes?",["Nos dois países","Não enterram","No país de origem","Na fronteira"],1,"Sobreviventes não são enterrados."],
["Visual",1,"Qual é o próximo: 1 ★, 2 ★★, 3 ★★★, 4 ___",["★★★★","★★","★","★★★★★"],0,"O número indica a quantidade de estrelas."],
["Interpretação",2,"Quantos animais Moisés levou na arca de cada espécie?",["2","7","Nenhum, era Noé","1"],2,"A arca era de Noé, não de Moisés."],
["Lógica",2,"Ana é mais alta que Bia. Bia é mais alta que Cida. Quem é a mais baixa?",["Ana","Bia","Cida","Não dá pra saber"],2,"Cida é a mais baixa das três."],
["Atenção",3,"Conte os F: “FINISHED FILES ARE THE RESULT OF YEARS OF SCIENTIFIC STUDY” — quantos?",["3","4","5","6"],2,"São 6 letras F (o OF também conta!)."],
["Enigmas",3,"Tenho chaves mas não abro portas. O que sou?",["Piano","Cofre","Mapa","Relógio"],0,"O piano tem teclas/chaves e não abre portas."],
["Pegadinhas",3,"Você entra numa sala escura com um fósforo. Há vela, lamparina e fogueira. O que acende primeiro?",["Vela","Lamparina","Fogueira","O fósforo"],3,"Primeiro você acende o fósforo."],
["Visual",3,"Qual forma completa: ■ □ ■ □ ___",["■","□","●","▲"],0,"Alterna cheio e vazio: ■."],
["Lógica",4,"Numa fila, João é o 5º da frente e o 5º de trás. Quantas pessoas há?",["10","9","11","8"],1,"4 na frente + João + 4 atrás = 9."],
["Interpretação",4,"Um médico diz: “tome 3 comprimidos, um a cada meia hora”. Quanto tempo até o último?",["1h30","1 hora","30 min","2 horas"],1,"0min, 30min, 60min: 1 hora."],
["Atenção",5,"Quantos 9 existem de 1 a 100?",["10","19","20","11"],2,"São 20: dez nas unidades e dez nas dezenas."],
["Enigmas",2,"O que tem cabeça e cauda, mas não tem corpo?",["Moeda","Cobra","Prego","Peixe"],0,"A moeda tem cara/cabeça e coroa/cauda."],
["Pegadinhas",2,"O que pesa mais: 1 kg de ferro ou 1 kg de algodão?",["Ferro","Algodão","Iguais","Depende"],2,"Os dois pesam 1 kg."],
["Visual",2,"Quantos lados tem um hexágono?",["5","6","7","8"],1,"Hexa = 6 lados."],
["Lógica",3,"Se ontem foi amanhã, hoje seria sexta. Que dia é hoje?",["Quarta","Quinta","Sexta","Domingo"],0,"Hoje é quarta: ontem (terça) seria amanhã de segunda... conferindo: se hoje fosse sexta, ontem quinta = amanhã de quarta. Logo hoje é quarta."],
["Interpretação",5,"Uma menina tem tantos irmãos quanto irmãs. Cada irmão tem metade de irmãos em relação às irmãs. Quantos filhos são?",["5","6","7","8"],2,"4 irmãs e 3 irmãos = 7 filhos."],
];
BUILDERS.desafios = function (level) {
  const lvl = LEVELS.indexOf(level) + 1;
  let cat = localStorage.getItem("gatexDesafiosCat") || "Misturado";
  const wrap = el("div", "mental-wrap");
  const cats = el("div", "mental-cats");
  const card = el("div", "mental-card");
  wrap.append(cats, card);
  $("boardWrap").appendChild(wrap);
  $("side").innerHTML = `<div class="side-card"><h3>Desafios Mentais</h3><p>10 desafios por partida, do jeitinho dos vídeos: atenção, lógica, pegadinhas, enigmas, interpretação e visual. Acerto vale 100 pontos, com bônus de rapidez. A explicação aparece depois de responder ♡</p></div>`;
  let questions = [], idx = 0, score = 0, hits = 0, answered = false, qStart = 0;
  function start() {
    let pool = MENTAL_BANK.filter((q) => (cat === "Misturado" || q[0] === cat) && Math.abs(q[1] - lvl) <= 1);
    if (pool.length < 10) pool = MENTAL_BANK.filter((q) => cat === "Misturado" || q[0] === cat);
    if (pool.length < 10) pool = MENTAL_BANK.slice();
    questions = shuffle(pool).slice(0, 10);
    idx = 0; score = 0; hits = 0;
    paintCats(); paintQ();
  }
  function paintCats() {
    cats.innerHTML = "";
    MENTAL_CATS.forEach((c) => {
      const b = el("button", "btn btn-soft mental-cat" + (c === cat ? " active" : ""), c);
      b.type = "button";
      b.addEventListener("click", () => { cat = c; try { localStorage.setItem("gatexDesafiosCat", c); } catch (e) {} start(); });
      cats.appendChild(b);
    });
  }
  function paintQ() {
    answered = false; qStart = Date.now();
    const q = questions[idx];
    card.innerHTML = "";
    card.appendChild(el("p", "mental-meta", `${q[0]} · Desafio ${idx + 1} de ${questions.length} · ★ ${score} pontos · ✓ ${hits}`));
    card.appendChild(el("h3", "mental-q", q[2]));
    const opts = el("div", "mental-opts");
    q[3].forEach((opt, i) => {
      const b = el("button", "btn mental-opt", opt);
      b.type = "button";
      b.addEventListener("click", () => {
        if (answered) return; answered = true;
        const right = i === q[4];
        const secs = (Date.now() - qStart) / 1000;
        if (right) { hits++; score += 100 + Math.max(0, 50 - Math.floor(secs) * 5); }
        [...opts.children].forEach((c, j) => {
          c.classList.toggle("right", j === q[4]);
          c.classList.toggle("wrong", j === i && !right);
          c.disabled = true;
        });
        const fb = el("p", "mental-feedback " + (right ? "ok" : "no"),
          (right ? "✓ Acertou! " : "✕ Não foi dessa vez. ") + q[5]);
        card.appendChild(fb);
        const next = el("button", "btn btn-primary mental-next", idx + 1 < questions.length ? "Próximo desafio →" : "Ver resultado ★");
        next.type = "button";
        next.addEventListener("click", () => {
          idx++;
          if (idx < questions.length) paintQ();
          else if (hits >= 6) winGame(`Você acertou ${hits} de ${questions.length} desafios e fez ${score} pontos! Cérebro afiadíssimo ★`);
          else loseGame(`Você acertou ${hits} de ${questions.length} e fez ${score} pontos. Jogar de novo pra melhorar? ♡`);
        });
        card.appendChild(next);
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
  }
  start();
  current.api = {
    check() { setMessage(`Desafio ${Math.min(idx + 1, questions.length)} de ${questions.length} · ${hits} acerto(s) · ${score} pontos ★`); },
    hint() { setMessage("Diquinha: lê o enunciado devagarinho — a pegadinha mora nos detalhes ♡"); },
  };
};

/* ================= Casos de Detetive ================= */
/* caso: [nível, título, tipo, história, suspeitos[[nome,desc]], pistas[], perguntas[[pergunta,opções,certa]], solução] */
const DETECTIVE_CASES = [
[1,"O bolo desaparecido","Mistério dos objetos","Na festa da vovó, o bolo de morango sumiu da mesa antes dos parabéns. Restou só um pratinho com farelos e uma pegada de patinha.",
[["Mimi, a gatinha","Dormia no sofá, com o focinho limpinho"],["Totó, o cachorro","Estava no quintal, com a pata suja de terra"],["Luna, a prima","Filmava a festa o tempo todo"]],
["O pratinho tinha farelos e uma pegada de patinha pequena.","Mimi dormia no sofá e estava limpinha.","A câmera da Luna mostra Totó entrando pela porta dos fundos.","Havia morangos no focinho do Totó."],
[["Quem pegou o bolo?",["Mimi","Totó","Luna"],1],["Qual pista entrega o culpado?",["A pegada e os morangos no focinho","O sofá","A câmera desligada"],0]],
"Totó entrou pela porta dos fundos, pegou o bolo e deixou pegada e morangos no focinho."],
[1,"O bilhete na biblioteca","Código secreto","Um bilhete apareceu dentro de um livro: “★ ♡ ★ = GATO”. Outro dizia: “♡ ★ = ?”. A bibliotecária quer saber a palavra.",
[["Ana","Adora códigos"],["Beto","Prefere quadrinhos"],["Clara","Organiza as prateleiras"]],
["★ ♡ ★ forma GATO: a primeira e a última letras são iguais.","Em GATO, ★ = G e também O? Não: símbolos iguais são letras iguais.","♡ é a segunda letra de GATO.","A segunda letra de GATO é A."],
[["O que significa ♡ ★?",["AG","GA","AO"],0],["Qual símbolo é a letra A?",["★","♡","Nenhum"],1]],
"Em GATO, ♡ = A e ★ aparece nas pontas; ♡ ★ lê-se AG."],
[2,"Etiquetas trocadas","Quem foi?","Na exposição da escola, as etiquetas do girassol e da violeta amanheceram trocadas. Só uma pessoa ficou sozinha na sala.",
[["Pedro","Regou as plantas às 8h, com a turma"],["Sofia","Ficou sozinha arrumando a sala às 9h"],["Rafa","Chegou às 10h, com os visitantes"]],
["As etiquetas foram trocadas entre 8h30 e 9h30.","Pedro saiu às 8h15 com a turma.","Rafa só chegou às 10h.","Sofia ficou sozinha na sala às 9h e admitiu que derrubou as etiquetas e recolocou sem olhar."],
[["Quem trocou as etiquetas?",["Pedro","Sofia","Rafa"],1],["Foi de propósito?",["Sim, maldade","Não, foi sem querer","Ninguém sabe"],1]],
"Sofia derrubou as etiquetas e recolocou trocadas sem perceber."],
[2,"Quem está mentindo?","Quem está mentindo?","O guarda-chuva lilás sumiu do cabide. Três pessoas estavam na sala.",
[["Marta","“Não saí da sala nem um minuto.”"],["Igor","“Vi a Marta sair às 15h com algo lilás.”"],["Duda","“O guarda-chuva estava no cabide às 14h50.”"]],
["O relógio da sala parou às 15h05, quando a porta bateu.","Igor estava no corredor e viu Marta sair.","Duda saiu às 14h55 e o guarda-chuva ainda estava lá.","Marta diz que nunca saiu, mas a porta bateu às 15h05."],
[["Quem está mentindo?",["Marta","Igor","Duda"],0],["A que horas Marta saiu?",["14h50","15h05","16h"],1]],
"Marta saiu às 15h05 com o guarda-chuva; o relógio parado e o depoimento de Igor provam."],
[3,"O presente da festa junina","Linha do tempo","O presente da quadrilha sumiu da barraca entre 19h e 20h.",
[["João","“Estive dançando das 19h às 20h.”"],["Maria","“Fui à barraca às 19h30 buscar pipoca.”"],["Zé","“Vi o presente na barraca às 19h45.”"],["Ana","“A barraca fechou às 20h.”"]],
["A foto da quadrilha das 19h40 mostra João e Maria dançando.","Zé viu o presente às 19h45.","Às 19h50, o vento derrubou a toalha da barraca.","O presente foi achado atrás da barraca, caído, sem pegadas ao redor."],
[["O que aconteceu com o presente?",["João pegou","Maria pegou","Caiu com o vento"],2],["Quem tinha álibi na foto?",["João e Maria","Zé","Ana"],0]],
"O vento derrubou a toalha e o presente caiu atrás da barraca; ninguém pegou."],
[3,"O relógio da torre","O que aconteceu?","O relógio da torre parou marcando 3h, mas todos ouviram as badaladas das 4h.",
[["Seu Lauro","Cuida do relógio há 30 anos"],["Pipa","A pombinha que mora na torre"],["Téo","O menino que conta as badaladas"]],
["Os ponteiros estavam travados por um ninho de gravetos.","As badaladas vêm de um sino separado, que funciona.","Pipa fez ninho atrás do mostrador.","Seu Lauro confirmou: sino e ponteiros são mecanismos diferentes."],
[["Por que o relógio marcava 3h?",["Acabou a pilha","Ninho travou os ponteiros","Alguém atrasou"],1],["Quem fez o ninho?",["Téo","Seu Lauro","Pipa"],2]],
"O ninho da Pipa travou os ponteiros, mas o sino continuou badalando."],
[4,"A chave do jardim","Quem foi?","A chave do portão do jardim sumiu. Quatro pessoas tinham acesso à gaveta.",
[["Rosa","Usa luvas de jardinagem azuis"],["Caio","Não gosta de jardim"],["Bia","Perdeu a própria chave ontem"],["Otávio","Chegou de viagem hoje"]],
["Na gaveta havia uma fibra de luva azul.","Bia foi vista no jardim de manhã, regando as flores.","Caio passou o dia no escritório, com testemunhas.","Otávio chegou só à noite, depois do sumiço.","Rosa emprestou as luvas para Bia ontem."],
[["Quem pegou a chave?",["Rosa","Bia","Caio"],1],["Qual pista engana no começo?",["A fibra da luva azul","O jardim","A gaveta"],0]],
"Bia pegou a chave emprestada sem avisar; a fibra azul era das luvas que Rosa emprestou a ela."],
[4,"O quadro virado","Mistério visual","Na galeria, um quadro amanheceu de cabeça para baixo. A câmera só gravou sombras.",
[["Lia","Alta, usa chapéu"],["Rui","Baixo, usa boné"],["Mara","Usa lenço na cabeça"]],
["A sombra na câmera usa chapéu de aba larga.","O quadro fica alto: só alguém alto alcança sem escada.","Não havia escada na sala.","Lia é a única alta e de chapéu; ela virou o quadro para limpar atrás e esqueceu de desvirar."],
[["Quem virou o quadro?",["Lia","Rui","Mara"],0],["Por quê?",["Pegadinha","Limpeza esquecida","Roubo"],1]],
"Lia virou para limpar e esqueceu; altura e chapéu entregam."],
[5,"O mapa do tesouro de papel","Código secreto","Um mapa antigo diz: “10 passos ao norte, depois o dobro para leste, depois metade do total para sul”. Começando na árvore, onde cavar?",
[["Capitã Violeta","Desenhou o mapa"],["Grilo","O mascote da tripulação"],["Seu Mapa","Vende mapas na feira"]],
["Norte: 10 passos.","Leste: o dobro de 10 = 20 passos.","Sul: metade do total (30) = 15 passos.","Resultado: 5 passos ao sul da linha da árvore e 20 a leste."],
[["Quantos passos para leste?",["10","20","30"],1],["No fim, você está ao norte ou ao sul da árvore?",["Norte","Sul","Na mesma linha"],1]],
"10 ao norte − 15 ao sul = 5 ao sul da árvore, e 20 a leste."],
[5,"Três depoimentos, uma verdade","Quem está mentindo?","O sino da capelinha tocou sozinho à meia-noite. Só um depoimento é verdadeiro.",
[["Alice","“O sino tocou porque o vento estava forte.”"],["Bruno","“Não havia vento nenhum à meia-noite.”"],["Célia","“O sino nem existe mais, foi retirado.”"]],
["O sino existe: foi visto de manhã.","Se só um depoimento é verdade, os outros dois são falsos.","Se Bruno dissesse a verdade, Alice e Célia mentiriam — possível.","Se Alice dissesse a verdade, Bruno mentiria (havia vento) e Célia também — também possível.","A estação do tempo registrou vento forte à meia-noite."],
[["Quem diz a verdade?",["Alice","Bruno","Célia"],0],["O que fez o sino tocar?",["Vento forte","Alguém puxou","Terremoto"],0]],
"O registro de vento forte confirma Alice; Bruno e Célia mentiram."],
];
BUILDERS.detetive = function (level) {
  const lvl = LEVELS.indexOf(level) + 1;
  let done = {};
  try { done = JSON.parse(localStorage.getItem("gatexCasosFeitos") || "{}"); } catch (e) {}
  const wrap = el("div", "detective-wrap");
  $("boardWrap").appendChild(wrap);
  $("side").innerHTML = `<div class="side-card"><h3>Arquivo de casos ⌕</h3><p>Leia a história, conheça os suspeitos, examine as pistas quantas vezes quiser e só então responda. Diquinha custa 30 pontos. Caso resolvido ganha carimbo de CONCLUÍDO ♡</p></div>`;
  let kase = null, answers = [], hints = 0, tries = 0;
  function list() {
    wrap.innerHTML = "";
    wrap.appendChild(el("h3", "detective-title", "⌕ Arquivo de casos"));
    const pool = DETECTIVE_CASES.map((c, i) => [c, i]).filter(([c]) => Math.abs(c[0] - lvl) <= 1);
    (pool.length ? pool : DETECTIVE_CASES.map((c, i) => [c, i])).forEach(([c, i]) => {
      const b = el("button", "btn detective-case",
        `${done[i] ? "✓ CONCLUÍDO · " : ""}Caso ${i + 1}: ${c[1]} — ${c[2]}`);
      b.type = "button";
      b.addEventListener("click", () => open(i));
      wrap.appendChild(b);
    });
  }
  function open(i) {
    kase = DETECTIVE_CASES[i]; answers = kase[6].map(() => -1); hints = 0; tries = 0;
    wrap.innerHTML = "";
    const file = el("div", "detective-file");
    file.appendChild(el("p", "detective-stamp", `CASO ${i + 1} · ${kase[2].toUpperCase()}`));
    file.appendChild(el("h3", "detective-title", kase[1]));
    file.appendChild(el("p", "detective-story", kase[3]));
    file.appendChild(el("h4", null, "Suspeitos e personagens"));
    kase[4].forEach(([n, d]) => file.appendChild(el("p", "detective-suspect", `• ${n} — ${d}`)));
    file.appendChild(el("h4", null, "Pistas ⌕"));
    kase[5].forEach((p) => file.appendChild(el("p", "detective-clue", `✦ ${p}`)));
    kase[6].forEach((q, qi) => {
      file.appendChild(el("h4", null, q[0]));
      const opts = el("div", "mental-opts");
      q[1].forEach((opt, oi) => {
        const b = el("button", "btn mental-opt", opt); b.type = "button";
        b.addEventListener("click", () => {
          answers[qi] = oi;
          [...opts.children].forEach((c, j) => c.classList.toggle("active", j === oi));
        });
        opts.appendChild(b);
      });
      file.appendChild(opts);
    });
    const confirm = el("button", "btn btn-primary mental-next", "Confirmar solução ⌕");
    confirm.type = "button";
    confirm.addEventListener("click", () => {
      if (answers.includes(-1)) { setMessage("Responde todas as perguntas antes de confirmar, detetive ♡", "warn"); return; }
      tries++;
      const hits = kase[6].filter((q, qi) => answers[qi] === q[2]).length;
      const score = Math.max(0, hits * 100 - hints * 30 - (tries - 1) * 20);
      if (hits === kase[6].length) {
        done[i] = true;
        try { localStorage.setItem("gatexCasosFeitos", JSON.stringify(done)); } catch (e) {}
        winGame(`Caso resolvido! ${hits} de ${kase[6].length} acertos · ${score} pontos. Solução: ${kase[7]}`);
      } else {
        setMessage(`Você acertou ${hits} de ${kase[6].length}. Revisa as pistas e tenta de novo — tentativa ${tries}.`, "warn");
      }
    });
    const back = el("button", "btn btn-soft mental-next", "← Voltar aos casos");
    back.type = "button"; back.addEventListener("click", list);
    file.append(confirm, back);
    wrap.appendChild(file);
    window.scrollTo(0, 0);
  }
  list();
  current.api = {
    check() { setMessage(kase ? `Caso em andamento: ${answers.filter((a) => a >= 0).length} de ${kase[6].length} perguntas respondidas · ${tries} tentativa(s)` : "Escolhe um caso do arquivo para começar ⌕"); },
    hint() {
      if (!kase) { setMessage("Diquinha: escolhe um caso primeiro ⌕"); return; }
      hints++;
      setMessage(`Diquinha (−30 pontos): relê a pista ${1 + (hints % kase[5].length)} com calma — ela conversa com outra pista ♡`);
    },
  };
};
