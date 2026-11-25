import { type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef, useId, useState } from 'react';
import s from './input.module.css';

type Base = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>;
export interface InputProps extends Base {
  label?: string; helperText?: string; error?: string;
  inputType?: 'text' | 'email' | 'password' | 'search' | 'textarea';
}

export const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  function Input({ label, helperText, error, inputType = 'text', className, ...rest }, ref) {
    const id = useId();
    const [show, setShow] = useState(false);
    const fieldCls = [s['field'], error ? s['fieldError'] : '', inputType === 'textarea' ? s['textarea'] : '', className ?? ''].filter(Boolean).join(' ');

    const renderField = () => {
      if (inputType === 'textarea') {
        return <textarea ref={ref as React.Ref<HTMLTextAreaElement>} id={id} className={fieldCls}
          aria-invalid={!!error} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} />;
      }
      const type = inputType === 'password' ? (show ? 'text' : 'password') : inputType;
      const inp = <input ref={ref as React.Ref<HTMLInputElement>} id={id} type={type}
        className={fieldCls} aria-invalid={!!error} {...rest} />;
      if (inputType !== 'password') return inp;
      return (
        <div className={s['pwWrap']}>
          {inp}
          <button type="button" className={s['pwToggle']} onClick={() => setShow(v => !v)}
            aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
        </div>
      );
    };

    return (
      <div className={s['wrap']}>
        {label && <label htmlFor={id} className={s['label']}>{label}</label>}
        {renderField()}
        {error ? <span className={s['errorText']}>{error}</span>
          : helperText ? <span className={s['helper']}>{helperText}</span> : null}
      </div>
    );
  },
);
