const STEPS = [
  { number: "01", label: "Garment", target: "step-garment" },
  { number: "02", label: "Design & colors", target: "step-design" },
  { number: "03", label: "Text", target: "step-text" },
  { number: "04", label: "Placement", target: "step-placement" },
  { number: "05", label: "Logos", target: "step-logos" },
  { number: "06", label: "Save & order", target: "step-export" },
];

export default function ConfiguratorSteps() {
  const goToStep = (step) => {
    document.getElementById(step.target)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  return (
    <nav className="configurator-steps" aria-label="Configurator steps">
      <p className="configurator-steps__eyebrow">BUILD YOUR KIT</p>
      {STEPS.map((step) => (
        <button
          className="configurator-steps__button"
          key={step.target}
          type="button"
          onClick={() => goToStep(step)}
        >
          <span className="configurator-steps__number">{step.number}</span>
          <span>{step.label}</span>
        </button>
      ))}
    </nav>
  );
}
