import { useEffect, useMemo, useState } from 'react';
import { HelpCircle, X, ArrowLeft, ArrowRight, Check, BookOpen } from 'lucide-react';
import { useLocation } from 'react-router-dom';

type GuideStep = { title: string; description: string; target?: string };

const appSteps: GuideStep[] = [
  { title: 'Seu catálogo', description: 'Aqui você descobre filmes, pesquisa títulos e abre cada detalhe.', target: '[data-help-target="catalog"]' },
  { title: 'Sua comunidade', description: 'Aqui você encontra amigos, pedidos, ranking e clubes de cinema.', target: '[data-help-target="community"]' },
  { title: 'Seu histórico', description: 'Aqui ficam os filmes assistidos, sua lista de Quero Assistir e suas listas.', target: '[data-help-target="my-movies"]' },
  { title: 'Tickets e recompensas', description: 'Aqui você usa tickets para personalizar o seu perfil.', target: '[data-help-target="store"]' },
  { title: 'Ajuda sempre disponível', description: 'Este botão abre o manual da tela atual ou o tour completo sempre que você precisar.', target: '[data-help-target="help"]' },
];

const screenGuides: Record<string, GuideStep[]> = {
  '/': [
    { title: 'Catálogo', description: 'Use esta área para encontrar filmes. Você pode pesquisar pelo nome ou navegar pelas categorias.', target: '[data-help-target="catalog"]' },
    { title: 'Filtros e Roleta', description: 'Use os filtros para refinar a busca e a Roleta para deixar o acaso escolher um filme.', target: '[data-help-target="catalog-tools"]' },
  ],
  '/friends': [
    { title: 'Rede & Amigos', description: 'Estas abas organizam seus amigos, pedidos e clubes.', target: '[data-help-target="community-tabs"]' },
    { title: 'Clubes de cinema', description: 'Nesta área você pode criar um clube ou entrar usando um código de convite.', target: '[data-help-target="clubs"]' },
  ],
  '/my-movies': [
    { title: 'Meus Filmes', description: 'Estas abas separam filmes assistidos, Quero Assistir e suas listas personalizadas.', target: '[data-help-target="my-movies-tabs"]' },
    { title: 'Ações rápidas', description: 'Cada card ajuda você a abrir um filme, editar uma lista ou organizar seu acervo.', target: '[data-help-target="my-movies-content"]' },
  ],
  '/store': [
    { title: 'Loja de Tickets', description: 'Escolha uma categoria para encontrar itens cosméticos para o seu perfil.', target: '[data-help-target="store-categories"]' },
    { title: 'Equipar itens', description: 'Cada card mostra o visual, o preço e a ação para comprar ou equipar um item.', target: '[data-help-target="store-items"]' },
  ],
  '/profile': [
    { title: 'Seu perfil', description: 'Veja aqui seu nível, tickets, estatísticas e atividades da comunidade.', target: '[data-help-target="profile"]' },
    { title: 'Personalização', description: 'Use os botões de perfil para abrir configurações ou personalizar sua experiência.', target: '[data-help-target="profile-actions"]' },
  ],
  '/feed': [
    { title: 'Feed Social', description: 'Aqui você acompanha avaliações e atividades recentes da comunidade.', target: '[data-help-target="feed"]' },
    { title: 'Interaja', description: 'Cada publicação reúne as informações do filme e as interações da comunidade.', target: '[data-help-target="feed-posts"]' },
  ],
};

export function HelpGuide() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'choice' | 'tour'>('choice');
  const [tourType, setTourType] = useState<'app' | 'screen'>('screen');
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const screenSteps = useMemo(() => screenGuides[location.pathname] || [{ title: 'Esta tela', description: 'Use os controles disponíveis para explorar esta área do Cinelândia.' }], [location.pathname]);
  const steps = tourType === 'app' ? appSteps : screenSteps;

  useEffect(() => {
    if (!open || mode !== 'tour') { setSpotlight(null); return; }
    const element = steps[stepIndex]?.target ? document.querySelector(steps[stepIndex].target!) : null;
    if (!element) { setSpotlight(null); return; }
    element.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const update = () => {
      const rect = element.getBoundingClientRect();
      setSpotlight({ top: rect.top - 8, left: rect.left - 8, width: rect.width + 16, height: rect.height + 16 });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => { window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true); };
  }, [open, mode, stepIndex, steps]);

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
          {spotlight && <div className="help-guide-spotlight" style={spotlight} aria-hidden="true" />}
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
