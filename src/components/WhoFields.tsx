import { Fragment } from "react";
import Photo, { type PhotoProps } from "./Photo";

export interface WhoFieldsProps { photo: PhotoProps; fields: { label: string; value: string }[]; }

export default function WhoFields({ photo, fields }: WhoFieldsProps) {
  return (
    <div className="who">
      <Photo {...photo} />
      <dl>{fields.map((f) => <Fragment key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></Fragment>)}</dl>
    </div>
  );
}
