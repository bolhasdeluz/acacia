import { Timestamp } from 'firebase/firestore'
import type {
  AgendaEvent,
  AppUser,
  CharityAction,
  FamilyRelative,
  ForumPost,
  ForumThread,
  GlobalConfig,
  GrandLodge,
  Lodge,
  ServiceListing,
  Work,
} from '@/types'

function ts(year: number, month: number, day: number): Timestamp {
  return Timestamp.fromDate(new Date(year, month - 1, day))
}

const NOW = Timestamp.now()

/** uid usado pela sessão de demonstração (login por senha, sem Firebase). */
export const DEMO_ADMIN_UID = 'demo-admin'

export const demoConfig: GlobalConfig = {
  nomePlataforma: 'Acácia (demonstração)',
  permitirAutoCadastro: true,
  sobreTexto:
    'A Acácia reúne Grandes Lojas masculinas, femininas e mistas em uma só plataforma de trabalho: gestão de membros, trabalhos, fórum, agenda, e uma rede de apoio mútuo entre irmãos e irmãs.',
  dedicatoriaTexto:
    'Aos fundadores, aos que ergueram as primeiras colunas, e a todos que mantiveram acesa a luz da fraternidade através das gerações.',
  emailContato: 'contato@acacia.org.br',
  telefoneContato: '(11) 4002-8922',
  enderecoContato: 'Rua das Acácias, 123 — São Paulo/SP',
  updatedAt: null,
}

export const demoGrandLodges: GrandLodge[] = [
  { id: 'glub', nome: 'Grande Loja Unida do Brasil', sigla: 'GLUB', tipo: 'masculina', fundacao: ts(1927, 3, 15), sede: 'Rio de Janeiro / RJ', createdAt: NOW },
  { id: 'glfb', nome: 'Grande Loja Feminina do Brasil', sigla: 'GLFB', tipo: 'feminina', fundacao: ts(1979, 9, 1), sede: 'São Paulo / SP', createdAt: NOW },
  { id: 'gomb', nome: 'Grande Oriente Misto do Brasil', sigla: 'GOMB', tipo: 'mista', fundacao: ts(2001, 5, 20), sede: 'Belo Horizonte / MG', createdAt: NOW },
]

export const demoLodges: Lodge[] = [
  { id: 'estrela-do-oriente', nome: 'Estrela do Oriente', numero: '123', oriente: 'São Paulo / SP', tipo: 'masculina', grandLodgeId: 'glub', fundacao: ts(1998, 3, 12), venerableId: 'sim-carlos-ferreira', secretaryId: 'sim-marcos-souza', status: 'ativa', latitude: -23.5505, longitude: -46.6333, createdAt: NOW },
  { id: 'luz-e-verdade', nome: 'Luz e Verdade', numero: '456', oriente: 'Campinas / SP', tipo: 'masculina', grandLodgeId: 'glub', fundacao: ts(2005, 6, 3), venerableId: 'sim-antonio-nogueira', secretaryId: null, status: 'ativa', latitude: -22.9099, longitude: -47.0626, createdAt: NOW },
  { id: 'fraternidade-universal', nome: 'Fraternidade Universal', numero: '789', oriente: 'Rio de Janeiro / RJ', tipo: 'masculina', grandLodgeId: 'glub', fundacao: ts(1962, 11, 8), venerableId: 'sim-fernando-rocha', secretaryId: null, status: 'ativa', latitude: -22.9068, longitude: -43.1729, createdAt: NOW },
  { id: 'uniao-e-progresso', nome: 'União e Progresso', numero: '234', oriente: 'Belo Horizonte / MG', tipo: 'masculina', grandLodgeId: 'glub', fundacao: ts(1988, 2, 20), venerableId: 'sim-gustavo-pereira', secretaryId: null, status: 'ativa', latitude: -19.9167, longitude: -43.9345, createdAt: NOW },
  { id: 'flor-de-acacia', nome: 'Flor de Acácia', numero: '12', oriente: 'São Paulo / SP', tipo: 'feminina', grandLodgeId: 'glfb', fundacao: ts(1985, 4, 18), venerableId: 'sim-julia-martins', secretaryId: 'sim-beatriz-costa', status: 'ativa', latitude: -23.56, longitude: -46.65, createdAt: NOW },
  { id: 'estrela-polar-feminina', nome: 'Estrela Polar Feminina', numero: '45', oriente: 'Campinas / SP', tipo: 'feminina', grandLodgeId: 'glfb', fundacao: ts(1994, 7, 22), venerableId: 'sim-camila-santos', secretaryId: null, status: 'ativa', latitude: -22.92, longitude: -47.05, createdAt: NOW },
  { id: 'harmonia', nome: 'Harmonia', numero: '78', oriente: 'Rio de Janeiro / RJ', tipo: 'feminina', grandLodgeId: 'glfb', fundacao: ts(2001, 10, 5), venerableId: 'sim-patricia-almeida', secretaryId: null, status: 'ativa', latitude: -22.89, longitude: -43.18, createdAt: NOW },
  { id: 'direito-humano-i', nome: 'Direito Humano Brasil I', numero: '3', oriente: 'Belo Horizonte / MG', tipo: 'mista', grandLodgeId: 'gomb', fundacao: ts(2003, 1, 30), venerableId: 'sim-eduardo-tavares', secretaryId: null, status: 'ativa', latitude: -19.93, longitude: -43.94, createdAt: NOW },
  { id: 'fraternidade-mista-do-sul', nome: 'Fraternidade Mista do Sul', numero: '7', oriente: 'Porto Alegre / RS', tipo: 'mista', grandLodgeId: 'gomb', fundacao: ts(2010, 8, 14), venerableId: 'sim-luciana-barros', secretaryId: null, status: 'ativa', latitude: -30.0346, longitude: -51.2177, createdAt: NOW },
]

function member(partial: Partial<AppUser> & Pick<AppUser, 'uid' | 'nome' | 'lodgeId' | 'role' | 'grauAtual'>): AppUser {
  return {
    email: `${partial.uid}@example.com`,
    fotoUrl: null,
    status: 'ativo',
    dataEntrada: ts(2015, 1, 1),
    dataNivelamento: null,
    dataExaltacao: null,
    historicoGraus: [],
    createdAt: NOW,
    ...partial,
  }
}

export const demoAdmin: AppUser = member({
  uid: DEMO_ADMIN_UID,
  nome: 'Administração (demonstração)',
  lodgeId: null,
  role: 'admin',
  grauAtual: 'mestre',
  dataEntrada: ts(2010, 5, 2),
})

export const demoMembers: AppUser[] = [
  demoAdmin,
  member({ uid: 'sim-carlos-ferreira', nome: 'Carlos Eduardo Ferreira', lodgeId: 'estrela-do-oriente', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1995, 2, 10), dataNivelamento: ts(1997, 2, 10), dataExaltacao: ts(1999, 2, 10) }),
  member({ uid: 'sim-marcos-souza', nome: 'Marcos Vinícius Souza', lodgeId: 'estrela-do-oriente', role: 'secretary', grauAtual: 'mestre', dataEntrada: ts(2001, 5, 20), dataNivelamento: ts(2003, 5, 20), dataExaltacao: ts(2005, 5, 20) }),
  member({ uid: 'sim-pedro-lima', nome: 'Pedro Henrique Lima', lodgeId: 'estrela-do-oriente', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2021, 8, 14), dataNivelamento: ts(2023, 8, 14) }),
  member({ uid: 'sim-rafael-ferreira', nome: 'Rafael Ferreira', lodgeId: 'fraternidade-universal', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2024, 3, 2) }),
  member({ uid: 'sim-antonio-nogueira', nome: 'Antônio Nogueira', lodgeId: 'luz-e-verdade', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1990, 6, 1), dataNivelamento: ts(1992, 6, 1), dataExaltacao: ts(1994, 6, 1) }),
  member({ uid: 'sim-bruno-alves', nome: 'Bruno Alves', lodgeId: 'luz-e-verdade', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2025, 1, 15) }),
  member({ uid: 'sim-fernando-rocha', nome: 'Fernando Rocha', lodgeId: 'fraternidade-universal', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1988, 9, 9), dataNivelamento: ts(1990, 9, 9), dataExaltacao: ts(1992, 9, 9) }),
  member({ uid: 'sim-gustavo-pereira', nome: 'Gustavo Pereira', lodgeId: 'uniao-e-progresso', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1997, 4, 4), dataNivelamento: ts(1999, 4, 4), dataExaltacao: ts(2001, 4, 4) }),
  member({ uid: 'sim-mariana-ferreira', nome: 'Mariana Ferreira', lodgeId: 'flor-de-acacia', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2019, 11, 3), dataNivelamento: ts(2021, 11, 3) }),
  member({ uid: 'sim-julia-martins', nome: 'Júlia Martins', lodgeId: 'flor-de-acacia', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1993, 3, 17), dataNivelamento: ts(1995, 3, 17), dataExaltacao: ts(1997, 3, 17) }),
  member({ uid: 'sim-beatriz-costa', nome: 'Beatriz Costa', lodgeId: 'flor-de-acacia', role: 'secretary', grauAtual: 'mestre', dataEntrada: ts(2000, 7, 25), dataNivelamento: ts(2002, 7, 25), dataExaltacao: ts(2004, 7, 25) }),
  member({ uid: 'sim-camila-santos', nome: 'Camila Santos', lodgeId: 'estrela-polar-feminina', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1996, 12, 1), dataNivelamento: ts(1998, 12, 1), dataExaltacao: ts(2000, 12, 1) }),
  member({ uid: 'sim-larissa-nogueira', nome: 'Larissa Nogueira', lodgeId: 'estrela-polar-feminina', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2025, 4, 10) }),
  member({ uid: 'sim-patricia-almeida', nome: 'Patrícia Almeida', lodgeId: 'harmonia', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(2002, 5, 5), dataNivelamento: ts(2004, 5, 5), dataExaltacao: ts(2006, 5, 5) }),
  member({ uid: 'sim-renata-oliveira', nome: 'Renata Oliveira', lodgeId: 'harmonia', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2018, 9, 30), dataNivelamento: ts(2020, 9, 30) }),
  member({ uid: 'sim-eduardo-tavares', nome: 'Eduardo Tavares', lodgeId: 'direito-humano-i', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(2004, 10, 12), dataNivelamento: ts(2006, 10, 12), dataExaltacao: ts(2008, 10, 12) }),
  member({ uid: 'sim-sofia-tavares', nome: 'Sofia Tavares', lodgeId: 'direito-humano-i', role: 'member', grauAtual: 'companheiro', dataEntrada: ts(2020, 2, 14), dataNivelamento: ts(2022, 2, 14) }),
  member({ uid: 'sim-diego-martins', nome: 'Diego Martins', lodgeId: 'direito-humano-i', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2025, 6, 1) }),
  member({ uid: 'sim-luciana-barros', nome: 'Luciana Barros', lodgeId: 'fraternidade-mista-do-sul', role: 'venerable', grauAtual: 'mestre', dataEntrada: ts(1999, 1, 8), dataNivelamento: ts(2001, 1, 8), dataExaltacao: ts(2003, 1, 8) }),
  member({ uid: 'sim-thiago-barros', nome: 'Thiago Barros', lodgeId: 'fraternidade-mista-do-sul', role: 'member', grauAtual: 'aprendiz', dataEntrada: ts(2024, 11, 20) }),
]

export const demoWorks: Work[] = [
  {
    id: 'w1', authorId: 'sim-pedro-lima', authorName: 'Pedro Henrique Lima', lodgeId: 'estrela-do-oriente',
    titulo: 'Os Símbolos do Grau de Companheiro', tema: 'Simbologia',
    resumo: 'Uma análise dos principais símbolos apresentados no segundo grau.',
    status: 'apresentado', dataAgendada: ts(2026, 5, 10), dataEntrega: ts(2026, 4, 28), dataApresentacao: ts(2026, 5, 10),
    arquivoUrl: null, createdAt: NOW, updatedAt: NOW,
  },
  {
    id: 'w2', authorId: 'sim-marcos-souza', authorName: 'Marcos Vinícius Souza', lodgeId: 'estrela-do-oriente',
    titulo: 'A Importância do Silêncio no Aprendizado', tema: 'Aprendizado',
    resumo: 'Reflexão sobre a postura do aprendiz nos trabalhos de loja.',
    status: 'entregue', dataAgendada: ts(2026, 7, 5), dataEntrega: ts(2026, 6, 20), dataApresentacao: null,
    arquivoUrl: null, createdAt: NOW, updatedAt: NOW,
  },
  {
    id: 'w3', authorId: 'sim-carlos-ferreira', authorName: 'Carlos Eduardo Ferreira', lodgeId: 'estrela-do-oriente',
    titulo: 'Fraternidade e Sociedade Moderna', tema: 'Filosofia', resumo: '',
    status: 'agendado', dataAgendada: ts(2026, 8, 15), dataEntrega: null, dataApresentacao: null,
    arquivoUrl: null, createdAt: NOW, updatedAt: NOW,
  },
]

export const demoForumThreads: Record<string, ForumThread[]> = {
  'estrela-do-oriente': [
    { id: 't1', lodgeId: 'estrela-do-oriente', titulo: 'Sugestões de tema para a próxima instrução', authorId: 'sim-marcos-souza', authorName: 'Marcos Vinícius Souza', createdAt: NOW, lastReplyAt: NOW, repliesCount: 2 },
    { id: 't2', lodgeId: 'estrela-do-oriente', titulo: 'Organização do jantar fraternal', authorId: 'sim-carlos-ferreira', authorName: 'Carlos Eduardo Ferreira', createdAt: NOW, lastReplyAt: NOW, repliesCount: 1 },
  ],
}

export const demoForumPosts: Record<string, ForumPost[]> = {
  'estrela-do-oriente/t1': [
    { id: 'p1', authorId: 'sim-marcos-souza', authorName: 'Marcos Vinícius Souza', conteudo: 'Pessoal, alguma sugestão de tema para a instrução do próximo trabalho?', createdAt: NOW },
    { id: 'p2', authorId: 'sim-pedro-lima', authorName: 'Pedro Henrique Lima', conteudo: 'Podíamos abordar a história da loja no aniversário dela.', createdAt: NOW },
  ],
  'estrela-do-oriente/t2': [
    { id: 'p3', authorId: 'sim-carlos-ferreira', authorName: 'Carlos Eduardo Ferreira', conteudo: 'Vamos marcar para o último sábado do mês.', createdAt: NOW },
  ],
}

export const demoAgendaEvents: Record<string, AgendaEvent[]> = {
  'estrela-do-oriente': [
    { id: 'e1', lodgeId: 'estrela-do-oriente', titulo: 'Sessão ordinária', descricao: 'Trabalho de grau de aprendiz', tipo: 'sessao', data: ts(2026, 7, 5), createdBy: 'sim-marcos-souza', createdAt: NOW },
    { id: 'e2', lodgeId: 'estrela-do-oriente', titulo: 'Instrução sobre simbologia', descricao: '', tipo: 'instrucao', data: ts(2026, 7, 19), createdBy: 'sim-carlos-ferreira', createdAt: NOW },
    { id: 'e3', lodgeId: 'estrela-do-oriente', titulo: 'Jantar fraternal', descricao: 'Confraternização aberta a familiares', tipo: 'evento', data: ts(2026, 8, 2), createdBy: 'sim-carlos-ferreira', createdAt: NOW },
  ],
}

export const demoRelatives: Record<string, FamilyRelative[]> = {
  'sim-carlos-ferreira': [
    { id: 'r1', ownerUid: 'sim-carlos-ferreira', nome: 'Mariana Ferreira', parentesco: 'Filha', geracao: 'descendente', linkedUserId: 'sim-mariana-ferreira', lodgeName: 'Flor de Acácia', grauAtual: 'companheiro', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
    { id: 'r2', ownerUid: 'sim-carlos-ferreira', nome: 'Rafael Ferreira', parentesco: 'Filho', geracao: 'descendente', linkedUserId: 'sim-rafael-ferreira', lodgeName: 'Fraternidade Universal', grauAtual: 'aprendiz', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
    { id: 'r3', ownerUid: 'sim-carlos-ferreira', nome: 'Antônio Ferreira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: null, lodgeName: 'Fraternidade Universal', grauAtual: 'mestre', dataEntrada: null, status: 'falecido', dataFalecimento: ts(2015, 6, 3), observacoes: '', createdAt: NOW },
  ],
  'sim-mariana-ferreira': [
    { id: 'r4', ownerUid: 'sim-mariana-ferreira', nome: 'Carlos Eduardo Ferreira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-carlos-ferreira', lodgeName: 'Estrela do Oriente', grauAtual: 'mestre', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
    { id: 'r5', ownerUid: 'sim-mariana-ferreira', nome: 'Rafael Ferreira', parentesco: 'Irmão', geracao: 'mesma_geracao', linkedUserId: 'sim-rafael-ferreira', lodgeName: 'Fraternidade Universal', grauAtual: 'aprendiz', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
  ],
  'sim-rafael-ferreira': [
    { id: 'r6', ownerUid: 'sim-rafael-ferreira', nome: 'Carlos Eduardo Ferreira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-carlos-ferreira', lodgeName: 'Estrela do Oriente', grauAtual: 'mestre', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
  ],
  'sim-larissa-nogueira': [
    { id: 'r7', ownerUid: 'sim-larissa-nogueira', nome: 'Antônio Nogueira', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-antonio-nogueira', lodgeName: 'Luz e Verdade', grauAtual: 'mestre', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
    { id: 'r8', ownerUid: 'sim-larissa-nogueira', nome: 'Ricardo Nogueira', parentesco: 'Avô', geracao: 'ascendente', linkedUserId: null, lodgeName: 'Loja não identificada', grauAtual: 'mestre', dataEntrada: null, status: 'falecido', dataFalecimento: ts(2008, 1, 22), observacoes: '', createdAt: NOW },
  ],
  'sim-thiago-barros': [
    { id: 'r9', ownerUid: 'sim-thiago-barros', nome: 'Renata Oliveira', parentesco: 'Cônjuge', geracao: 'mesma_geracao', linkedUserId: 'sim-renata-oliveira', lodgeName: 'Harmonia', grauAtual: 'companheiro', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
    { id: 'r10', ownerUid: 'sim-thiago-barros', nome: 'Luciana Barros', parentesco: 'Mãe', geracao: 'ascendente', linkedUserId: 'sim-luciana-barros', lodgeName: 'Fraternidade Mista do Sul', grauAtual: 'mestre', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
  ],
  'sim-sofia-tavares': [
    { id: 'r11', ownerUid: 'sim-sofia-tavares', nome: 'Eduardo Tavares', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: 'sim-eduardo-tavares', lodgeName: 'Direito Humano Brasil I', grauAtual: 'mestre', dataEntrada: null, status: 'ativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
    { id: 'r12', ownerUid: 'sim-sofia-tavares', nome: 'Helena Tavares', parentesco: 'Avó', geracao: 'ascendente', linkedUserId: null, lodgeName: null, grauAtual: null, dataEntrada: null, status: 'falecido', dataFalecimento: ts(2019, 9, 30), observacoes: '', createdAt: NOW },
  ],
  'sim-pedro-lima': [
    { id: 'r13', ownerUid: 'sim-pedro-lima', nome: 'José Roberto Lima', parentesco: 'Pai', geracao: 'ascendente', linkedUserId: null, lodgeName: 'Estrela do Oriente', grauAtual: 'companheiro', dataEntrada: null, status: 'inativo', dataFalecimento: null, observacoes: '', createdAt: NOW },
  ],
}

export const demoServices: ServiceListing[] = [
  { uid: 'sim-carlos-ferreira', nome: 'Carlos Eduardo Ferreira', fotoUrl: null, lodgeId: 'estrela-do-oriente', categoria: 'Advocacia', titulo: 'Advogado tributarista', descricao: 'Atendimento a pessoa física e pequenas empresas, consultoria tributária e planejamento sucessório.', contato: '(11) 99999-0001 · carlos@example.com', ativo: true, createdAt: NOW, updatedAt: NOW },
  { uid: 'sim-marcos-souza', nome: 'Marcos Vinícius Souza', fotoUrl: null, lodgeId: 'estrela-do-oriente', categoria: 'Contabilidade', titulo: 'Contador — abertura e gestão de MEI/ME', descricao: 'Ajudo irmãos a formalizar e manter a contabilidade de pequenos negócios.', contato: '(11) 98888-0002', ativo: true, createdAt: NOW, updatedAt: NOW },
  { uid: 'sim-mariana-ferreira', nome: 'Mariana Ferreira', fotoUrl: null, lodgeId: 'flor-de-acacia', categoria: 'Design gráfico', titulo: 'Identidade visual e materiais para eventos', descricao: 'Criação de logotipos, convites e materiais impressos para lojas e eventos fraternos.', contato: 'mariana.design@example.com', ativo: true, createdAt: NOW, updatedAt: NOW },
]

export const demoCharityActions: CharityAction[] = [
  { id: 'c1', titulo: 'Campanha do agasalho 2025', organizacao: 'Casa de Acolhida Bom Samaritano', tipo: 'campanha', descricao: 'Arrecadação de agasalhos e cobertores para o inverno.', valor: null, data: ts(2025, 6, 15), lodgeId: 'estrela-do-oriente', responsavelId: 'sim-carlos-ferreira', responsavelNome: 'Carlos Eduardo Ferreira', createdAt: NOW },
  { id: 'c2', titulo: 'Doação mensal', organizacao: 'Lar dos Idosos Vovó Maria', tipo: 'doacao', descricao: 'Contribuição mensal para custeio de alimentação e medicamentos.', valor: 1500, data: ts(2025, 7, 1), lodgeId: 'flor-de-acacia', responsavelId: 'sim-mariana-ferreira', responsavelNome: 'Mariana Ferreira', createdAt: NOW },
  { id: 'c3', titulo: 'Parceria para reforma da creche', organizacao: 'Creche Comunitária Pequenos Passos', tipo: 'parceria', descricao: 'Mão de obra voluntária e materiais de construção para reforma do telhado.', valor: 8200, data: ts(2025, 4, 20), lodgeId: 'direito-humano-i', responsavelId: 'sim-eduardo-tavares', responsavelNome: 'Eduardo Tavares', createdAt: NOW },
]
