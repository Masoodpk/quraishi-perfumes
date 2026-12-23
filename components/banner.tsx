import { Breadcrumb } from './bits';
import { Photo } from './photo';

/** Black page heading, with the collection's own photo when it has one. */
export function Banner({ title, text, image, crumbs }: { title: string; text?: string; image?: string; crumbs: [string, string?][] }) {
  return (
    <header className="qp-banner">
      {image && <div className="qp-banner__photo"><Photo path={image} alt="" sizes="100vw" priority /></div>}
      <div className="qp-container">
        <Breadcrumb items={crumbs} />
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </header>
  );
}
