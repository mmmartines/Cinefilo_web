import { useEffect, useMemo, useState } from 'react';
import { HelpCircle, X, ArrowLeft, ArrowRight, Check, BookOpen } from 'lucide-react';
import { useLocation } from 'react-router-dom';

type GuideStep = { title: string; description: string };

const appSteps: GuideStep[] = [
  { title: 'Seu catálogo', description: 'Explore filmes, pesquise títulos, use filtros e abra a Roleta para descobrir o que assistir.' },
  { title: 'Sua comunidade', description: 'Em Rede & Amigos você encontra amigos, pedidos, ranking e clubes de cinema.' },
  { title: 'Seu histórico', description: 'Em Meus Filmes você organiza o que assistiu, sua lista de Quero Assistir e listas personalizadas.' },
  { title: 'Tickets e recompensas', description: 'A Loja usa seus tickets para liberar molduras, fundos, acentos, animações e títulos.' },
  { title: 'Ajuda sempre disponível', description: 'Use o botão ? para reabrir este tour completo ou ver somente o guia da tela atual.' },
];

const screenGuides: Record<string, GuideStep[]> = {
  '/': [
    { title: 'Catálogo', description: 'Use a busca para encontrar um filme ou escolha Em Alta, Em Breve e Cinemas Próximos.' },
    { title: 'Filtros e Roleta', description: 'Filtre por gênero e provedor. Na aba Roleta, deixe o acaso escolher um filme.' },
  ],
  '/friends': [
    { title: 'Rede & Amigos', description: 'Alterne entre amigos, pedidos e clubes usando as abas no topo.' },
    { title: 'Clubes de cinema', description: 'Crie um clube ou entre em um com o código de convite.' },
  ],
  '/my-movies': [
    { title: 'Meus Filmes', description: 'Alterne entre assistidos, Quero Assistir e suas listas personalizadas.' },
    { title: 'Ações rápidas', description: 'Abra um filme para ver detalhes, editar uma lista ou compartilhar quando disponível.' },
  ],
  '/store': [
    { title: 'Loja de Tickets', description: 'Escolha uma categoria para encontrar itens cosméticos para o seu perfil.' },
    { title: 'Equipar itens', description: 'Itens comprados podem ser equipados para personalizar sua experiência.' },
  ],
  '/profile': [
    { title: 'Seu perfil', description: 'Veja seu nível, tickets, estatísticas e atividades da comunidade.' },
    { title: 'Personalização', description: 'Use a engrenagem para acessar configurações e a Loja para personalizar seu perfil.' },
  ],
  '/feed': [
    { title: 'Feed Social', description: 'Acompanhe avaliações e atividades recentes da comunidade.' },
    { title: 'Interaja', description: 'Abra uma publicação para acompanhar a conversa e reagir.' },
  ],
};

export function HelpGuide() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'choice' | 'tour'>('choice');
  const [tourType, setTourType] = useState<'app' | 'screen'>('screen');
  const [stepIndex, setStepIndex] = useState(0);
  const screenSteps = useMemo(() => screenGuides[location.pathname] || [{ title: 'Esta tela', description: 'Use os controles disponíveis para explorar esta área do Cinelândia.' }], [location.pathname]);
  const steps = tourType === 'app' ? appSteps : screenSteps;

  useEffect(() => {
    if (localStorage.getItem('cinefilo_help_seen') !== '1') {
      setOpen(true);
      setMode('choice');
    }
  }, []);

  const close = () => {
    localStorage.setItem('cinefilo_help_seen', '1');
    setOpen(false);
    setStepIndex(0);
    setMode('choice');
  };

  const start = (type: 'app' | 'screen') => {
    setTourType(type);
    setStepIndex(0);
    setMode('tour');
  };

  return (
    <>
      <button className="help-guide-trigger" type="button" onClick={() => { setOpen(true); setMode('choice'); }} aria-label="Abrir ajuda e guias" title="Ajuda e guias">
        <HelpCircle size={22} aria-hidden="true" />
      </button>
      {open && (
        <div className="help-guide-backdrop" role="presentation" onClick={close}>
          <section className="help-guide-modal" role="dialog" aria-modal="true" aria-labelledby="help-guide-title" onClick={(event) => event.stopPropagation()}>
            <button className="help-guide-close" type="button" onClick={close} aria-label="Fechar ajuda" title="Fechar"><X size={20} /></button>
            {mode === 'choice' ? (
              <>
                <div className="help-guide-icon"><BookOpen size={28} /></div>
                <h2 id="help-guide-title">Como usar o Cinelândia</h2>
                <p>Escolha um guia rápido para esta tela ou conheça a aplicação inteira.</p>
                <div className="help-guide-options">
                  <button type="button" onClick={() => start('screen')}><strong>Guia desta tela</strong><span>{location.pathname === '/' ? 'Catálogo' : 'Área atual'} · {screenSteps.length} passos</span></button>
                  <button type="button" onClick={() => start('app')}><strong>Tour da aplicação</strong><span>Visão geral · {appSteps.length} passos</span></button>
                </div>
                <button className="help-guide-skip" type="button" onClick={close}>Agora não</button>
              </>
            ) : (
              <>
                <span className="help-guide-progress">Passo {stepIndex + 1} de {steps.length}</span>
                <h2 id="help-guide-title">{steps[stepIndex].title}</h2>
                <p>{steps[stepIndex].description}</p>
                <div className="help-guide-progressbar"><span style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} /></div>
                <div className="help-guide-actions">
                  <button type="button" onClick={() => setMode('choice')}>Trocar guia</button>
                  <div>
                    {stepIndex > 0 && <button type="button" onClick={() => setStepIndex((value) => value - 1)}><ArrowLeft size={17} />Anterior</button>}
                    {stepIndex < steps.length - 1 ? <button className="help-guide-primary" type="button" onClick={() => setStepIndex((value) => value + 1)}>Próximo<ArrowRight size={17} /></button> : <button className="help-guide-primary" type="button" onClick={close}><Check size={17} />Concluir</button>}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
