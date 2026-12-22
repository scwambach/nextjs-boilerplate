import "./styles.scss";

export interface DotsProps {
  count: number;
  activeIndex: number;
  onSelect: (index: number) => void;
}

export default function Dots({ count, activeIndex, onSelect }: DotsProps) {
  return (
    <div className="dots" role="group" aria-label="Choose slide">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          className="dots-button"
          aria-label={`Go to slide ${index + 1}`}
          aria-current={index === activeIndex}
          onClick={() => onSelect(index)}
        />
      ))}
    </div>
  );
}
