interface TMyInput extends React.InputHTMLAttributes<HTMLInputElement> {
  ref?: React.Ref<HTMLInputElement>;
}

export function TextField({ placeholder, ref, ...props }: TMyInput) {
  return (
    <input
      className="border focus:border-red-500"
      placeholder={placeholder}
      ref={ref}
      {...props}
    />
  );
}
