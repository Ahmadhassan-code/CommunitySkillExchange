interface StarRatingProps {
  value: number;
  onChange?: (val: number) => void;
  readonly?: boolean;
}

export default function StarRating({ value, onChange, readonly = false }: StarRatingProps) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={`text-xl ${star <= value ? 'text-yellow-400' : 'text-slate-300'} ${
            !readonly ? 'hover:text-yellow-400 cursor-pointer' : 'cursor-default'
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
