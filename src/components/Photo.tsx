export interface PhotoProps { src: string; alt: string; width: 640; height: 800; }

export default function Photo({ src, alt, width, height }: PhotoProps) {
  return <img className="photo" src={src} width={width} height={height} alt={alt} loading="eager" decoding="async" />;
}
