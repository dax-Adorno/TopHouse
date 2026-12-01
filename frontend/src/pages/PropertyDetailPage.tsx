import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PropertyPhoto } from "../components/PropertyPhoto";
import { getPublicProperty } from "../lib/api";
import {
  buildPropertyContactHref,
  propertyContactActionLabel,
} from "../lib/contact";
import {
  approximateLocationLabel,
  buildApproximateMapHref,
} from "../lib/location";
import { formatArea, formatMoney, operationLabel } from "../lib/propertyFormat";
import type { PropertyImage, PublicProperty } from "../types/property";

type LoadState = "loading" | "success" | "error";

function getGallery(property: PublicProperty): PropertyImage[] {
  return property.imagenes.length > 0
    ? property.imagenes
    : [
        {
          id: 0,
          url: "",
          url_thumbnail: "",
          ancho: 1200,
          alto: 800,
          orden: 0,
          es_portada: true,
        },
      ];
}

export function PropertyDetailPage() {
  const { slug } = useParams();
  const [property, setProperty] = useState<PublicProperty | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [selectedImage, setSelectedImage] = useState(0);
  const photoViewer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    getPublicProperty(slug, controller.signal)
      .then((response) => {
        setProperty(response);
        setSelectedImage(0);
        setState("success");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setState("error");
      });
    return () => controller.abort();
  }, [slug]);

  const gallery = useMemo(
    () => (property ? getGallery(property) : []),
    [property],
  );
  const hero = gallery[selectedImage] ?? gallery[0];
  const stepPhoto = (direction: number) =>
    setSelectedImage(
      (index) => (index + direction + gallery.length) % gallery.length,
    );

  if (state === "loading") {
    return (
      <section className="detail-state" role="status">
        Cargando propiedad...
      </section>
    );
  }

  if (!slug || state === "error" || property === null) {
    return (
      <section className="detail-state detail-state-error" role="alert">
        No pudimos cargar esta propiedad.
        <Link className="button button-secondary" to="/propiedades">
          Volver al catálogo
        </Link>
      </section>
    );
  }

  return (
    <section className="property-detail">
      <div className="detail-topbar">
        <Link to="/propiedades">Volver al catálogo</Link>
        <span>{operationLabel(property.tipo_operacion)}</span>
      </div>
      <div className="detail-hero">
        <div className="detail-copy">
          <p className="eyebrow">
            {property.localidad}
            {property.zona ? `, ${property.zona}` : ""}
          </p>
          <h1>{property.titulo}</h1>
          <p className="detail-price">{formatMoney(property)}</p>
        </div>
        <a
          className="button button-primary"
          href={buildPropertyContactHref(property)}
          target="_blank"
          rel="noreferrer"
        >
          {propertyContactActionLabel()}
        </a>
      </div>
      <div className="detail-gallery">
        <div className="detail-main-image">
          {hero?.url ? (
            <button
              type="button"
              className="detail-photo-open"
              onClick={() => photoViewer.current?.showModal()}
            >
              <PropertyPhoto
                image={hero}
                alt={property.titulo}
                priority
                branded
              />
              <span>Ampliar foto</span>
            </button>
          ) : (
            <PropertyPhoto image={hero} alt={property.titulo} priority />
          )}
        </div>
        <dialog
          ref={photoViewer}
          className="property-photo-viewer"
          aria-label="Fotos de la propiedad"
          onKeyDown={(event) => {
            if (
              gallery.length < 2 ||
              !["ArrowLeft", "ArrowRight"].includes(event.key)
            )
              return;
            event.preventDefault();
            stepPhoto(event.key === "ArrowLeft" ? -1 : 1);
          }}
        >
          <form method="dialog">
            <button type="submit" autoFocus>
              Cerrar
            </button>
          </form>
          <PropertyPhoto
            image={hero}
            alt={`${property.titulo}, foto ${selectedImage + 1}`}
            branded
          />
          {gallery.length > 1 && (
            <div className="photo-viewer-controls">
              <button type="button" onClick={() => stepPhoto(-1)}>
                Anterior
              </button>
              <span role="status">
                {selectedImage + 1} de {gallery.length}
              </span>
              <button type="button" onClick={() => stepPhoto(1)}>
                Siguiente
              </button>
            </div>
          )}
        </dialog>
        {gallery.length > 1 ? (
          <div className="detail-thumbs" aria-label="Galería de imágenes">
            {gallery.map((image, index) => (
              <button
                aria-label={`Ver imagen ${index + 1}`}
                aria-pressed={selectedImage === index}
                key={image.id}
                onClick={() => setSelectedImage(index)}
                type="button"
              >
                <PropertyPhoto image={image} alt="" thumbnail />
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {!!property.videos?.length && (
        <section className="detail-videos" aria-labelledby="property-videos">
          <h2 id="property-videos">Videos de la propiedad</h2>
          <div className="detail-video-grid">
            {property.videos.map((video, index) => (
              <video
                key={video.url}
                controls
                playsInline
                preload="none"
                aria-label={`Video ${index + 1} de ${property.titulo}`}
              >
                <source src={video.url} type="video/mp4" />
                Tu navegador no puede reproducir este video.
              </video>
            ))}
          </div>
        </section>
      )}
      <div className="detail-content">
        <article className="detail-description">
          <p className="eyebrow">Concepto &amp; arquitectura</p>
          <h2>Descripción</h2>
          <p>{property.descripcion}</p>
        </article>
        <aside className="detail-summary" aria-label="Resumen de la propiedad">
          <p className="eyebrow">Ficha técnica</p>
          <dl>
            <div>
              <dt>Tipo</dt>
              <dd>{property.tipo_propiedad}</dd>
            </div>
            <div>
              <dt>Dormitorios</dt>
              <dd>{property.dormitorios ?? "-"}</dd>
            </div>
            <div>
              <dt>Baños</dt>
              <dd>{property.banios ?? "-"}</dd>
            </div>
            <div>
              <dt>Sup. cubierta</dt>
              <dd>{formatArea(property.superficie_cubierta)}</dd>
            </div>
            <div>
              <dt>Sup. total</dt>
              <dd>{formatArea(property.superficie_total)}</dd>
            </div>
            <div>
              <dt>Ubicación</dt>
              <dd>
                {property.localidad}
                {property.zona ? `, ${property.zona}` : ""}
              </dd>
            </div>
          </dl>
          <a
            className="button button-primary detail-summary-contact"
            href={buildPropertyContactHref(property)}
            target="_blank"
            rel="noreferrer"
          >
            {propertyContactActionLabel()}
          </a>
        </aside>
      </div>
      <div className="detail-location">
        <div>
          <h2>Ubicación aproximada</h2>
          <p>
            La ubicación pública muestra zona y localidad. La dirección exacta
            se comparte durante la consulta comercial.
          </p>
        </div>
        <a
          className="button button-secondary"
          href={buildApproximateMapHref(property)}
          rel="noreferrer"
          target="_blank"
        >
          Ver {approximateLocationLabel(property)} en el mapa
        </a>
      </div>
    </section>
  );
}
