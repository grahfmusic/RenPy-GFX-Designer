import React from 'react';

// Fix: Use a discriminated union for props to support polymorphic 'as' prop.
// This allows the Button to be rendered as a <button> or <label> with
// type-safe props for each element.

// Common props shared between button and label variants
interface BaseButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  icon?: React.ReactNode;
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

  const baseClasses = "inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClasses = {
    primary: 'text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
    secondary: 'text-indigo-300 bg-indigo-900/50 hover:bg-indigo-900/80 focus:ring-indigo-500 border-indigo-700',
    ghost: 'text-gray-300 bg-transparent hover:bg-gray-700 focus:ring-gray-500',
  };

  const finalClassName = `${baseClasses} ${variantClasses[variant]} ${className}`;
  
  const content = (
    <>
      {icon && <span className="mr-2 -ml-1">{icon}</span>}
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
