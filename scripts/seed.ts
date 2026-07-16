/**
 * Popula o Firestore com uma simulação: 3 Grandes Lojas (masculina, feminina e
 * mista), várias lojas filiadas de números e cidades diferentes, membros com
 * graus e datas variadas, e parentes maçons interligando membros entre lojas
 * e Grandes Lojas diferentes — inclusive parentes falecidos/inativos, sem
 * conta na plataforma, apenas como registro genealógico.
 *
 * Uso:
 *   GOOGLE_APPLICATION_CREDENTIALS=/caminho/para/serviceAccountKey.json npm run seed
 */
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore'

initializeApp({ credential: applicationDefault() })
const db = getFirestore()

function ts(year: number, month: number, day: number): Timestamp {
  return Timestamp.fromDate(new Date(year, month - 1, day))
}

function jitter(coord: number): number {
  return coord + (Math.random() - 0.5) * 0.15
}

const CITIES = {
  saoPaulo: { oriente: 'São Paulo / SP', lat: -23.5505, lng: -46.6333 },
  campinas: { oriente: 'Campinas / SP', lat: -22.9099, lng: -47.0626 },
  rio: { oriente: 'Rio de Janeiro / RJ', lat: -22.9068, lng: -43.1729 },
  bh: { oriente: 'Belo Horizonte / MG', lat: -19.9167, lng: -43.9345 },
  poa: { oriente: 'Porto Alegre / RS', lat: -30.0346, lng: -51.2177 },
}

const grandLodges = [
  { id: 'glub', nome: 'Grande Loja Unida do Brasil', sigla: 'GLUB', tipo: 'masculina', fundacao: ts(1927, 3, 15), sede: CITIES.rio.oriente },
  { id: 'glfb', nome: 'Grande Loja Feminina do Brasil', sigla: 'GLFB', tipo: 'feminina', fundacao: ts(1979, 9, 1), sede: CITIES.saoPaulo.oriente },
  { id: 'gomb', nome: 'Grande Oriente Misto do Brasil', sigla: 'GOMB', tipo: 'mista', fundacao: ts(2001, 5, 20), sede: CITIES.bh.oriente },
] as const

const lodges = [
  { id: 'estrela-do-oriente', nome: 'Estrela do Oriente', numero: '123', tipo: 'masculina', grandLodgeId: 'glub', city: CITIES.saoPaulo, fundacao: ts(1998, 3, 12) },
  { id: 'luz-e-verdade', nome: 'Luz e Verdade', numero: '456', tipo: 'masculina', grandLodgeId: 'glub', city: CITIES.campinas, fundacao: ts(2005, 6, 3) },
  { id: 'fraternidade-universal', nome: 'Fraternidade Universal', numero: '789', tipo: 'masculina', grandLodgeId: 'glub', city: CITIES.rio, fundacao: ts(1962, 11, 8) },
  { id: 'uniao-e-progresso', nome: 'União e Progresso', numero: '234', tipo: 'masculina', grandLodgeId: 'glub', city: CITIES.bh, fundacao: ts(1988, 2, 20) },
  { id: 'flor-de-acacia', nome: 'Flor de Acácia', numero: '12', tipo: 'feminina', grandLodgeId: 'glfb', city: CITIES.saoPaulo, fundacao: ts(1985, 4, 18) },
  { id: 'estrela-polar-feminina', nome: 'Estrela Polar Feminina', numero: '45', tipo: 'feminina', grandLodgeId: 'glfb', city: CITIES.campinas, fundacao: ts(1994, 7, 22) },
  { id: 'harmonia', nome: 'Harmonia', numero: '78', tipo: 'feminina', grandLodgeId: 'glfb', city: CITIES.rio, fundacao: ts(2001, 10, 5) },
  { id: 'direito-humano-i', nome: 'Direito Humano Brasil I', numero: '3', tipo: 'mista', grandLodgeId: 'gomb', city: CITIES.bh, fundacao: ts(2003, 1, 30) },
  { id: 'fraternidade-mista-do-sul', nome: 'Fraternidade Mista do Sul', numero: '7', tipo: 'mista', grandLodgeId: 'gomb', city: CITIES.poa, fundacao: ts(2010, 8, 14) },
] as const

interface SeedUser {
  uid: string
  nome: string
  email: string
  lodgeId: string
  role: 'venerable' | 'secretary' | 'member'
  grauAtual: 'aprendiz' | 'companheiro' | 'mestre'
  dataEntrada: Timestamp
  dataNivelamento: Timestamp | null
  dataExaltacao: Timestamp | null
}

const users: SeedUser[] = [
  { uid: 'sim-carlos-ferreira', nome: 'Carlos Eduardo Ferreira', email: 'carlos.ferreira@example.com', lodgeId: 'estrela-do-oriente', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1995, 2, 10), dataNivelamento: ts(1997, 2, 10), dataExaltacao: ts(1999, 2, 10) },
  { uid: 'sim-marcos-souza', nome: 'Marcos Vinícius Souza', email: 'marcos.souza@example.com', lodgeId: 'estrela-do-oriente', role: 'secretary', grauAtual: 'mestre', dataEntrada: ts(2001, 5, 20), dataNivelamento: ts(2003, 5, 20), dataExaltacao: ts(2005, 5, 20) },
  { uid: 'sim-pedro-lima', nome: 'Pedro Henrique Lima', email: 'pedro.lima@example.com', lodgeId: 'estrela-do-oriente', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2021, 8, 14), dataNivelamento: ts(2023, 8, 14), dataExaltacao: null },
  { uid: 'sim-rafael-ferreira', nome: 'Rafael Ferreira', email: 'rafael.ferreira@example.com', lodgeId: 'fraternidade-universal', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2024, 3, 2), dataNivelamento: null, dataExaltacao: null },
  { uid: 'sim-antonio-nogueira', nome: 'Antônio Nogueira', email: 'antonio.nogueira@example.com', lodgeId: 'luz-e-verdade', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1990, 6, 1), dataNivelamento: ts(1992, 6, 1), dataExaltacao: ts(1994, 6, 1) },
  { uid: 'sim-bruno-alves', nome: 'Bruno Alves', email: 'bruno.alves@example.com', lodgeId: 'luz-e-verdade', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2025, 1, 15), dataNivelamento: null, dataExaltacao: null },
  { uid: 'sim-fernando-rocha', nome: 'Fernando Rocha', email: 'fernando.rocha@example.com', lodgeId: 'fraternidade-universal', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1988, 9, 9), dataNivelamento: ts(1990, 9, 9), dataExaltacao: ts(1992, 9, 9) },
  { uid: 'sim-gustavo-pereira', nome: 'Gustavo Pereira', email: 'gustavo.pereira@example.com', lodgeId: 'uniao-e-progresso', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1997, 4, 4), dataNivelamento: ts(1999, 4, 4), dataExaltacao: ts(2001, 4, 4) },
  { uid: 'sim-mariana-ferreira', nome: 'Mariana Ferreira', email: 'mariana.ferreira@example.com', lodgeId: 'flor-de-acacia', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2019, 11, 3), dataNivelamento: ts(2021, 11, 3), dataExaltacao: null },
  { uid: 'sim-julia-martins', nome: 'Júlia Martins', email: 'julia.martins@example.com', lodgeId: 'flor-de-acacia', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1993, 3, 17), dataNivelamento: ts(1995, 3, 17), dataExaltacao: ts(1997, 3, 17) },
  { uid: 'sim-beatriz-costa', nome: 'Beatriz Costa', email: 'beatriz.costa@example.com', lodgeId: 'flor-de-acacia', role: 'secretary', grauAtual: 'mestre', dataEntrada: ts(2000, 7, 25), dataNivelamento: ts(2002, 7, 25), dataExaltacao: ts(2004, 7, 25) },
  { uid: 'sim-camila-santos', nome: 'Camila Santos', email: 'camila.santos@example.com', lodgeId: 'estrela-polar-feminina', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1996, 12, 1), dataNivelamento: ts(1998, 12, 1), dataExaltacao: ts(2000, 12, 1) },
  { uid: 'sim-larissa-nogueira', nome: 'Larissa Nogueira', email: 'larissa.nogueira@example.com', lodgeId: 'estrela-polar-feminina', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2025, 4, 10), dataNivelamento: null, dataExaltacao: null },
  { uid: 'sim-patricia-almeida', nome: 'Patrícia Almeida', email: 'patricia.almeida@example.com', lodgeId: 'harmonia', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(2002, 5, 5), dataNivelamento: ts(2004, 5, 5), dataExaltacao: ts(2006, 5, 5) },
  { uid: 'sim-renata-oliveira', nome: 'Renata Oliveira', email: 'renata.oliveira@example.com', lodgeId: 'harmonia', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2018, 9, 30), dataNivelamento: ts(2020, 9, 30), dataExaltacao: null },
  { uid: 'sim-eduardo-tavares', nome: 'Eduardo Tavares', email: 'eduardo.tavares@example.com', lodgeId: 'direito-humano-i', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(2004, 10, 12), dataNivelamento: ts(2006, 10, 12), dataExaltacao: ts(2008, 10, 12) },
  { uid: 'sim-sofia-tavares', nome: 'Sofia Tavares', email: 'sofia.tavares@example.com', lodgeId: 'direito-humano-i', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2020, 2, 14), dataNivelamento: ts(2022, 2, 14), dataExaltacao: null },
  { uid: 'sim-diego-martins', nome: 'Diego Martins', email: 'diego.martins@example.com', lodgeId: 'direito-humano-i', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2025, 6, 1), dataNivelamento: null, dataExaltacao: null },
  { uid: 'sim-luciana-barros', nome: 'Luciana Barros', email: 'luciana.barros@example.com', lodgeId: 'fraternidade-mista-do-sul', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1999, 1, 8), dataNivelamento: ts(2001, 1, 8), dataExaltacao: ts(2003, 1, 8) },
  { uid: 'sim-thiago-barros', nome: 'Thiago Barros', email: 'thiago.barros@example.com', lodgeId: 'fraternidade-mista-do-sul', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2024, 11, 20), dataNivelamento: null, dataExaltacao: null },
]

// Fichas de parentes (algumas ligadas a outros membros da plataforma, outras
// apenas registros de família — inclusive falecidos, sem conta própria).
interface SeedRelative {
  ownerUid: string
  nome: string
  parentesco: string
  geracao: 'ascendente' | 'mesma_geracao' | 'descendente'
  linkedUserId: string | null
  lodgeName: string | null
  grauAtual: 'aprendiz' | 'companheiro' | 'mestre' | null
  status: 'ativo' | 'inativo' | 'falecido'
  dataFalecimento: Timestamp | null
}

const relatives: SeedRelative[] = [
  // Carlos Eduardo Ferreira: pai da Mariana (loja feminina) e do Rafael (outra loja masculina) — família espalhada por duas Grandes Lojas.
  { ownerUid: 'sim-carlos-ferreira', nome: 'Mariana Ferreira', parentesco: 'Filha', geracao: 'descendente', linkedUserId: 'sim-mariana-ferreira', lodgeName: 'Flor de Acácia', grauAtual: 'companheiro', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-carlos-ferreira', nome: 'Rafael Ferreira', parentesco: 'Filho', geracao: 'descendente', linkedUserId: 'sim-rafael-ferreira', lodgeName: 'Fraternidade Universal', grauAtual: 'aprendiz', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-carlos-ferreira', nome: 'Antônio Ferreira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: null, lodgeName: 'Fraternidade Universal', grauAtual: 'mestre', status: 'falecido', dataFalecimento: ts(2015, 6, 3) },

  // Espelhado nos perfis dos filhos.
  { ownerUid: 'sim-mariana-ferreira', nome: 'Carlos Eduardo Ferreira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-carlos-ferreira', lodgeName: 'Estrela do Oriente', grauAtual: 'mestre', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-mariana-ferreira', nome: 'Rafael Ferreira', parentesco: 'Irmão', geracao: 'mesma_geracao', linkedUserId: 'sim-rafael-ferreira', lodgeName: 'Fraternidade Universal', grauAtual: 'aprendiz', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-rafael-ferreira', nome: 'Carlos Eduardo Ferreira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-carlos-ferreira', lodgeName: 'Estrela do Oriente', grauAtual: 'mestre', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-rafael-ferreira', nome: 'Mariana Ferreira', parentesco: 'Irmã', geracao: 'mesma_geracao', linkedUserId: 'sim-mariana-ferreira', lodgeName: 'Flor de Acácia', grauAtual: 'companheiro', status: 'ativo', dataFalecimento: null },

  // Antônio Nogueira (Luz e Verdade, masculina) é pai de Larissa Nogueira (Estrela Polar Feminina, feminina).
  { ownerUid: 'sim-antonio-nogueira', nome: 'Larissa Nogueira', parentesco: 'Filha', geracao: 'descendente', linkedUserId: 'sim-larissa-nogueira', lodgeName: 'Estrela Polar Feminina', grauAtual: 'aprendiz', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-larissa-nogueira', nome: 'Antônio Nogueira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-antonio-nogueira', lodgeName: 'Luz e Verdade', grauAtual: 'mestre', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-larissa-nogueira', nome: 'Ricardo Nogueira', parentesco: 'Avô', geracao: 'ascendente', linkedUserId: null, lodgeName: 'Loja não identificada', grauAtual: 'mestre', status: 'falecido', dataFalecimento: ts(2008, 1, 22) },

  // Casal em Grandes Lojas diferentes: Thiago Barros (mista, GOMB) e Renata Oliveira (feminina, GLFB).
  { ownerUid: 'sim-thiago-barros', nome: 'Renata Oliveira', parentesco: 'Cônjuge', geracao: 'mesma_geracao', linkedUserId: 'sim-renata-oliveira', lodgeName: 'Harmonia', grauAtual: 'companheiro', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-renata-oliveira', nome: 'Thiago Barros', parentesco: 'Cônjuge', geracao: 'mesma_geracao', linkedUserId: 'sim-thiago-barros', lodgeName: 'Fraternidade Mista do Sul', grauAtual: 'aprendiz', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-thiago-barros', nome: 'Luciana Barros', parentesco: 'Mãe', geracao: 'ascendente', linkedUserId: 'sim-luciana-barros', lodgeName: 'Fraternidade Mista do Sul', grauAtual: 'mestre', status: 'ativo', dataFalecimento: null },

  // Sofia e Eduardo Tavares: pai e filha na mesma loja mista.
  { ownerUid: 'sim-eduardo-tavares', nome: 'Sofia Tavares', parentesco: 'Filha', geracao: 'descendente', linkedUserId: 'sim-sofia-tavares', lodgeName: 'Direito Humano Brasil I', grauAtual: 'companheiro', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-sofia-tavares', nome: 'Eduardo Tavares', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-eduardo-tavares', lodgeName: 'Direito Humano Brasil I', grauAtual: 'mestre', status: 'ativo', dataFalecimento: null },
  { ownerUid: 'sim-sofia-tavares', nome: 'Helena Tavares', parentesco: 'Avó', geracao: 'ascendente', linkedUserId: null, lodgeName: null, grauAtual: null, status: 'falecido', dataFalecimento: ts(2019, 9, 30) },

  // Parente inativo (deixou de frequentar a loja, mas segue vivo e cadastrado como registro de família).
  { ownerUid: 'sim-pedro-lima', nome: 'José Roberto Lima', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: null, lodgeName: 'Estrela do Oriente', grauAtual: 'companheiro', status: 'inativo', dataFalecimento: null },
]

async function seed() {
  console.log('Gravando Grandes Lojas...')
  for (const gl of grandLodges) {
    const { id, ...data } = gl
    await db.doc(`grandLodges/${id}`).set({ ...data, createdAt: FieldValue.serverTimestamp() })
  }

  console.log('Gravando lojas...')
  for (const l of lodges) {
    const { id, city, ...data } = l
    await db.doc(`lodges/${id}`).set({
      ...data,
      oriente: city.oriente,
      latitude: jitter(city.lat),
      longitude: jitter(city.lng),
      venerableId: users.find((u) => u.lodgeId === id && u.role === 'venerable')?.uid ?? null,
      secretaryId: users.find((u) => u.lodgeId === id && u.role === 'secretary')?.uid ?? null,
      status: 'ativa',
      createdAt: FieldValue.serverTimestamp(),
    })
  }

  console.log('Gravando membros...')
  for (const u of users) {
    await db.doc(`users/${u.uid}`).set({
      uid: u.uid,
      nome: u.nome,
      email: u.email,
      fotoUrl: null,
      role: u.role,
      lodgeId: u.lodgeId,
      status: 'ativo',
      grauAtual: u.grauAtual,
      dataEntrada: u.dataEntrada,
      dataNivelamento: u.dataNivelamento,
      dataExaltacao: u.dataExaltacao,
      historicoGraus: [],
      createdAt: FieldValue.serverTimestamp(),
    })
  }

  console.log('Gravando árvore genealógica...')
  for (const r of relatives) {
    const { ownerUid, ...data } = r
    await db.collection(`users/${ownerUid}/relatives`).add({
      ownerUid,
      ...data,
      dataEntrada: null,
      observacoes: '',
      createdAt: FieldValue.serverTimestamp(),
    })
  }

  console.log(
    `Pronto: ${grandLodges.length} Grandes Lojas, ${lodges.length} lojas, ${users.length} membros, ${relatives.length} fichas de parentesco.`,
  )
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
