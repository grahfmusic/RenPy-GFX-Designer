import React from 'react';

// Fix: Use a discriminated union for props to support polymorphic 'as' prop.
// This allows the Button to be rendered as a <button> or <label> with
// type-safe props for each element.

// Common props shared between button and label variants
interface BaseButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  // Fix: Use a more specific type for icon to ensure it's a cloneable element
  // that can accept a className prop. This resolves the TypeScript error.
  icon?: React.ReactElement<{ className?: string }>;
}

// Props when rendering as a <button>
type ButtonAsButton = BaseButtonProps & {
  as?: 'button';
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

// Props when rendering as a <label>
type ButtonAsLabel = BaseButtonProps & {
  as: 'label';
} & React.LabelHTMLAttributes<HTMLLabelElement>;

// The final `ButtonProps` is a union of the two possibilities
type ButtonProps = ButtonAsButton | ButtonAsLabel;

export const Button: React.FC<ButtonProps> = (props) => {
  // Common props are destructured once for use in shared logic.
  const { variant = 'primary', className = '', icon, children } = props;

  const baseClasses = "inline-flex items-center justify-center px-3 py-1.5 border text-xs font-semibold rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#2F3652] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClasses = {
    primary: 'text-white bg-blue-600 hover:bg-blue-500 focus:ring-blue-500 border-transparent',
    secondary: 'text-blue-200 bg-blue-900/50 hover:bg-blue-900/80 focus:ring-blue-500 border-blue-700/50',
    ghost: 'text-gray-300 bg-transparent hover:bg-white/10 focus:ring-gray-400 border-transparent',
  };

  const finalClassName = `${baseClasses} ${variantClasses[variant]} ${className}`;
  
  const content = (
    <>
      {/* Fix: With a correctly typed icon prop, the unsafe cast is no longer needed. */}
      {icon && <span className="mr-2 -ml-0.5 h-4 w-4">{React.cloneElement(icon, { className: "w-full h-full" })}</span>}
      {children}
    </>
  );

  if (props.as === 'label') {
    // We destructure to get the `...rest` of the props, but rename the
    // already-declared variables to `_` prefixed throwaways to avoid redeclaration.
    const { as: _as, children: _children, variant: _variant, className: _className, icon: _icon, ...rest } = props;
    return (
      <label className={finalClassName} {...rest}>
        {content}
      </label>
    );
  }

  // The default case is a button. We use the same pattern to get the `...rest` of the button props.
  const { as: _as, children: _children, variant: _variant, className: _className, icon: _icon, ...rest } = props;
  return (
    <button className={finalClassName} {...rest}>
      {content}
    </button>
  );
};