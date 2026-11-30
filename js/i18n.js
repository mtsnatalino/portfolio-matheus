import { PROFILE } from './config.js';
const dict = {
  "nav.about": {
    "pt": "Sobre",
    "en": "About"
  },
  "nav.what": {
    "pt": "O que eu faço",
    "en": "What I do"
  },
  "nav.projects": {
    "pt": "Projetos",
    "en": "Projects"
  },
  "nav.contact": {
    "pt": "Contato",
    "en": "Contact"
  },
  "hero.greet": {
    "pt": "Olá! Eu sou",
    "en": "Hello! I am"
  },
  "about.tag": {
    "pt": "Sobre mim",
    "en": "About me"
  },
  "about.text": {
    "pt": "Sou estudante do último semestre de Análise e Desenvolvimento de Sistemas na FATEC e AWS Certified Cloud Practitioner, com foco em computação em nuvem, automação e soluções de atendimento com Amazon Connect. Tenho experiência em suporte N1 e N2, automação, testes e análise de incidentes. Participei do AWS re/Start e da formação em Amazon Connect da Campinho Digital. Hoje desenvolvo projetos práticos de arquitetura serverless e integração de sistemas. Busco uma oportunidade para contribuir com a equipe e continuar evoluindo em tecnologia.",
    "en": "I am in the final semester of Systems Analysis and Development at FATEC and hold the AWS Certified Cloud Practitioner certification. My focus is cloud computing, automation and customer service solutions with Amazon Connect. My experience includes L1/L2 support, automation, software testing and incident analysis. I completed AWS re/Start and Amazon Connect training at Campinho Digital. I now build hands-on serverless architecture and integration projects, and seek an opportunity to contribute and keep growing in technology."
  },
  "services.t1": {
    "pt": "O",
    "en": "What"
  },
  "services.t2": {
    "pt": "que",
    "en": "I"
  },
  "services.t3": {
    "pt": "eu",
    "en": "work"
  },
  "services.t4": {
    "pt": "faço",
    "en": "on"
  },
  "career.t1": {
    "pt": "Minha carreira",
    "en": "My career"
  },
  "career.t2": {
    "pt": "experiência",
    "en": "experience"
  },
  "edu.title": {
    "pt": "Formação acadêmica",
    "en": "Education"
  },
  "credentials.title": {
    "pt": "Certificações & credenciais",
    "en": "Certifications & credentials"
  },
  "projects.my": {
    "pt": "Meus",
    "en": "My"
  },
  "projects.title": {
    "pt": "Projetos",
    "en": "Projects"
  },
  "duel.kicker": {
    "pt": "Minha área de atuação",
    "en": "My focus"
  },
  "duel.sub": {
    "pt": "Conectando atendimento e automação na nuvem.",
    "en": "Connecting customer service and cloud automation."
  },
  "duel.left": {
    "pt": "Atendimento digital",
    "en": "Digital customer service"
  },
  "duel.right": {
    "pt": "Automação serverless",
    "en": "Serverless automation"
  },
  "duel.note": {
    "pt": "Projetos práticos com Amazon Connect, Python e serviços AWS.",
    "en": "Hands-on projects with Amazon Connect, Python and AWS services."
  },
  "automation": {
    "pt": "Automação",
    "en": "Automation"
  },
  "stack.title": {
    "pt": "Competências técnicas",
    "en": "Technical skills"
  },
  "stack.sub": {
    "pt": "Stack & ferramentas",
    "en": "Stack & tools"
  },
  "contact.title": {
    "pt": "Vamos conversar",
    "en": "Let’s talk"
  },
  "languages": {
    "pt": "Português nativo · Inglês: leitura intermediária, conversação em desenvolvimento.",
    "en": "Native Portuguese · English: intermediate reading, conversational skills in development."
  },
  "availability": {
    "pt": "Aberto a oportunidades profissionais nacionais e internacionais.",
    "en": "Open to professional opportunities in Brazil and internationally."
  },
  "footer.credits": {
    "pt": "Créditos do modelo 3D",
    "en": "3D model credits"
  },
  "footer.model": {
    "pt": "Modelo 3D",
    "en": "3D model"
  },
  "footer.byAuthor": {
    "pt": "por",
    "en": "by"
  },
  "footer.modified": {
    "pt": "modificado",
    "en": "modified"
  }
};
export const I18N = Object.fromEntries(['pt','en'].map(lang=>[lang,Object.fromEntries(Object.entries(dict).map(([key,value])=>[key,value[lang]]))]));
I18N.pt['about.text']=PROFILE.about.pt; I18N.en['about.text']=PROFILE.about.en;
