/* ============================================ MÓDULO ADVOCACIA: matérias e temas
   Tema com id já tem aula (TOPICS[id], com adv: true). Os outros aparecem como "em breve". */
const ADV = [
  { nome: 'Direito Processual Civil', lei: 'cpc', temas: [{ id: 'contestacao', nome: 'Prazos e contestação' }, { nome: 'Petição inicial e tutela provisória' }, { nome: 'Provas e saneamento' }, { nome: 'Recursos' }, { nome: 'Cumprimento de sentença e execução' }] },
  { nome: 'Direito Civil', lei: 'cc', temas: [{ nome: 'Prescrição e decadência' }, { nome: 'Contratos' }, { nome: 'Responsabilidade civil' }, { nome: 'Família e sucessões' }] },
  { nome: 'Direito do Trabalho', lei: 'clt', temas: [{ nome: 'Vínculo, jornada e verbas rescisórias' }, { nome: 'Dano moral e estabilidades' }] },
  { nome: 'Processo do Trabalho', lei: 'clt', temas: [{ nome: 'Reclamação, defesa e audiência' }, { nome: 'Recursos e execução trabalhista' }] },
  { nome: 'Direito Penal', lei: 'cp', temas: [{ nome: 'Teoria do crime' }, { nome: 'Crimes contra a administração pública' }, { nome: 'Penas e prescrição' }] },
  { nome: 'Direito Processual Penal', lei: 'cpp', temas: [{ nome: 'Inquérito, prisões e liberdade' }, { nome: 'Resposta à acusação e audiência' }, { nome: 'Recursos e habeas corpus' }] },
  { nome: 'Direito Constitucional', lei: 'cf', temas: [{ nome: 'Direitos e garantias fundamentais' }, { nome: 'Controle de constitucionalidade' }] },
  { nome: 'Direito Público', lei: 'cf', temas: [{ nome: 'Precatórios e RPV' }, { nome: 'Responsabilidade do Estado' }, { nome: 'Improbidade, licitações e servidores' }] },
  { nome: 'Normas internacionais no Brasil', temas: [{ nome: 'Tratados de direitos humanos e sua força no Brasil' }] }
];
