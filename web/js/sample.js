/* Fictional sample data for trying the app */
window.SAMPLE_CV = function () {
  const b = (en) => ({ ar: '', en });
  const id = () => Math.random().toString(36).slice(2, 10);
  return {
    version: 1, mode: 'en', previewLang: 'en',
    personal: {
      photo: '', honorific: 'dr', rank: 'associate',
      name: b('Sarah Ahmed Alotaibi'),
      nationality: b('Saudi'),
      college: b('College of Computer Science and Engineering'),
      department: b('Department of Computer Science'),
      phone: '+966 50 000 0000', email: 'salotaibi@uj.edu.sa', orcid: '0000-0002-1825-0097',
    },
    qualifications: [
      { id: id(), degree: 'phd', degreeOther: b(''), major: b('Computer Science'), institution: b('University of Manchester, UK'), year: '2016' },
      { id: id(), degree: 'master', degreeOther: b(''), major: b('Software Engineering'), institution: b('King Abdulaziz University'), year: '2011' },
      { id: id(), degree: 'bachelor', degreeOther: b(''), major: b('Computer Science'), institution: b('King Abdulaziz University'), year: '2007' },
    ],
    adminRoles: [
      { id: id(), title: b('Vice Dean for Graduate Studies and Research'), period: { mode: 'range', from: '2021', to: '', current: true, year: '' } },
      { id: id(), title: b('Chair, Academic Accreditation Committee'), period: { mode: 'year', from: '', to: '', current: false, year: '2019' } },
    ],
    career: [
      { id: id(), title: b('Associate Professor'), org: b('University of Jeddah'), period: { mode: 'range', from: '2021', to: '', current: true, year: '' } },
      { id: id(), title: b('Assistant Professor'), org: b('University of Jeddah'), period: { mode: 'range', from: '2016', to: '2021', current: false, year: '' } },
      { id: id(), title: b('Lecturer'), org: b('King Abdulaziz University'), period: { mode: 'range', from: '2011', to: '2012', current: false, year: '' } },
    ],
    certificates: [
      { id: id(), name: b('Fellow of the Higher Education Academy (FHEA)'), issuer: b('Advance HE, UK'), year: '2018' },
    ],
    experience: [
      { id: id(), type: 'teaching', title: b('Undergraduate courses'), period: { mode: 'range', from: '2016', to: '', current: true, year: '' }, details: b('Data Structures and Algorithms\nSoftware Engineering\nMachine Learning') },
      { id: id(), type: 'research', title: b('Principal investigator, Arabic text analytics project'), period: { mode: 'range', from: '2022', to: '2024', current: false, year: '' }, details: b('Statistical analysis and model evaluation in Python and R') },
      { id: id(), type: 'admin', title: b('Council membership'), period: { mode: 'range', from: '2019', to: '2023', current: false, year: '' }, details: b('Member of the College Council') },
    ],
    supervision: [
      { id: id(), title: b('Deep learning models for Arabic sentiment analysis'), level: 'master', role: 'main', student: b(''), org: b('University of Jeddah'), period: { mode: 'range', from: '2022', to: '2024', current: false, year: '' }, details: b('') },
    ],
    service: [
      { id: id(), type: 'committee', title: b('Curriculum Development Committee'), role: b('Chair'), org: b('University of Jeddah'), period: { mode: 'range', from: '2021', to: '', current: true, year: '' }, details: b('') },
      { id: id(), type: 'volunteer', title: b('Volunteer programming mentor'), role: b(''), org: b('Jeddah Coding Club'), period: { mode: 'range', from: '2020', to: '', current: true, year: '' }, details: b('') },
    ],
    awards: [
      { id: id(), name: b('Teaching Excellence Award'), issuer: b('University of Jeddah'), date: { p: 'ym', y: '2022', m: '5', d: '' } },
    ],
    conferences: [
      { id: id(), name: b('International Conference on Artificial Intelligence and Applications'), location: b('Riyadh, Saudi Arabia'), participation: 'presenter', date: { p: 'ymd', y: '2023', m: '11', d: '14' } },
    ],
    courses: [
      { id: id(), name: b('Introduction to Data Analysis with Python'), org: b('Deanship of Academic Development'), date: { p: 'ym', y: '2024', m: '2', d: '' } },
    ],
    skills: [
      { id: id(), text: b('Team leadership') },
      { id: id(), text: b('Public speaking') },
      { id: id(), text: b('Project management') },
      { id: id(), text: b('Problem solving') },
    ],
    custom: [
      { id: id(), title: b('Languages'), style: 'tags', text: b('Arabic (native), English (fluent), French (basic)'), entries: [] },
    ],
    interests: [
      { id: id(), text: b('Machine Learning') },
      { id: id(), text: b('Arabic NLP') },
      { id: id(), text: b('Software Engineering') },
    ],
    books: [
      { id: id(), text: b('Alotaibi, S. (2022). Introduction to Natural Language Processing. University of Jeddah Press.') },
    ],
    publications: [
      { id: id(), text: b('Alotaibi, S., & Hassan, M. (2023). A transformer-based approach for Arabic text classification. Journal of King Saud University – Computer and Information Sciences, 35(4), 101–118.') },
      { id: id(), text: b('Alotaibi, S. (2020). Evaluating software quality in educational environments. Arab Journal of Computing, 12(2), 45–60.') },
    ],
  };
};
