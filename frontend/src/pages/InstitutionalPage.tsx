import { Link } from "react-router-dom";
import { buildGeneralContactHref, contactActionLabel } from "../lib/contact";

const sections = {
  nosotros: {
    title: "Nosotros",
  },
  proyectos: {
    title: "Proyectos",
    description: "Un espacio para conocer los proyectos de TopHouse.",
    pending:
      "Próximamente encontrarás aquí los proyectos, sus imágenes y sus detalles.",
  },
  obras: {
    title: "Obras",
    description: "Un espacio para conocer nuestras obras.",
    pending: "Próximamente compartiremos las obras y sus avances.",
  },
};

export type InstitutionalSection = keyof typeof sections;

export function InstitutionalPage({
  section,
}: {
  section: InstitutionalSection;
}) {
  const content = sections[section];
  return (
    <section
      className={
        section === "nosotros"
          ? "institutional-page about-page"
          : "institutional-page"
      }
      aria-labelledby="institutional-title"
    >
      <div className="institutional-heading">
        <p className="eyebrow">TopHouse · Merlo, San Luis</p>
        <h1 id="institutional-title">{content.title}</h1>
        {section !== "nosotros" && <p>{sections[section].description}</p>}
      </div>
      {section === "nosotros" ? (
        <>
          <div className="contact-grid">
            <article className="institutional-panel">
              <h2>De la idea al proyecto</h2>
              <p>
                En TopHouse reunimos inmobiliaria, arquitectura y diseño en
                Merlo, San Luis. Trabajamos con un equipo de profesionales y
                técnicos para adaptar cada propuesta a tus necesidades y a tu
                presupuesto.
              </p>
              <p>
                Desarrollamos planos y visualizaciones digitales para que puedas
                ver el proyecto antes de invertir. También planificamos las
                instalaciones pensando en cómo vas a usar el espacio a futuro.
              </p>
            </article>
            <article className="institutional-panel">
              <h2>En qué podemos ayudarte</h2>
              <ul>
                <li>
                  Relevamientos, proyectos, planos municipales y presupuestos.
                </li>
                <li>Dirección técnica y obras llave en mano.</li>
                <li>Ampliaciones, remodelaciones y locales comerciales.</li>
                <li>Diseño de interiores, paisajismo y parquización.</li>
                <li>Consultas inmobiliarias y alquileres temporarios.</li>
              </ul>
            </article>
          </div>
          <div className="institutional-actions about-actions">
            <Link className="button button-primary" to="/arquitectura">
              Ver proyectos
            </Link>
            <Link className="button button-secondary" to="/contacto">
              Consultar con TopHouse
            </Link>
          </div>
        </>
      ) : (
        <div className="institutional-panel">
          <span className="publication-status">Próximamente</span>
          <p>{sections[section].pending}</p>
          <div className="institutional-actions">
            <Link className="button button-primary" to="/contacto">
              Consultar con TopHouse
            </Link>
            <Link className="button button-secondary" to="/propiedades">
              Ver propiedades
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

export function ContactPage() {
  return (
    <section className="institutional-page" aria-labelledby="contact-title">
      <div className="institutional-heading">
        <p className="eyebrow">TopHouse · Merlo, San Luis</p>
        <h1 id="contact-title">Contacto</h1>
        <p>Hablemos de tu próxima propiedad.</p>
      </div>
      <div className="contact-grid">
        <article className="institutional-panel">
          <h2>Contactá con TopHouse</h2>
          <p>
            Consultanos por las propiedades y por nuestros servicios de
            inmobiliaria y arquitectura.
          </p>
          <a className="button button-primary" href={buildGeneralContactHref()}>
            {contactActionLabel()}
          </a>
        </article>
        <aside className="institutional-panel" aria-label="Datos de contacto">
          <dl className="contact-details">
            <div>
              <dt>Teléfono</dt>
              <dd>
                <a href="tel:+5492664320295">+54 9 2664 32-0295</a>
              </dd>
            </div>
            <div>
              <dt>Ubicación</dt>
              <dd>Merlo, San Luis</dd>
            </div>
          </dl>
          <p>
            Si tu consulta es por una propiedad, usá el botón de contacto de su
            ficha para incluir el enlace de la publicación.
          </p>
          <Link className="button button-secondary" to="/propiedades">
            Ir al catálogo
          </Link>
        </aside>
      </div>
    </section>
  );
}
