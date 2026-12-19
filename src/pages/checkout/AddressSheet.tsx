import { useRef, useState } from 'react';
import type { Address } from '../../types';
import { EMPTY_ADDRESS, normalisePhone, validateAddress, type AddressErrors, type AddressFields } from '../../lib/address';
import { INDIAN_STATES } from '../../data/checkout';
import { useStore } from '../../store/hooks';
import { Sheet } from '../../components/Sheet';
import { FieldError } from '../../components/Bits';
import { useToast } from '../../components/Toast';

export function AddressCard({ address }: { address: Address }) {
  return (
    <div className="address">
      <p className="address__name">
        {address.name} <span className="address__type">{address.type}</span>
      </p>
      <p>
        {address.line1}
        {address.line2 && `, ${address.line2}`}
      </p>
      <p>
        {address.city}, {address.state} {address.pincode}
      </p>
      <p className="address__phone">Phone: {address.phone.replace(/(\d{5})(\d{5})/, '$1 $2')}</p>
    </div>
  );
}

/** Pick a saved address, or add a new one (saved on this device only). */
export function AddressSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<'list' | 'add'>('list');
  const close = () => {
    setMode('list');
    onClose();
  };
  return (
    <Sheet open={open} onClose={close} title={mode === 'list' ? 'Deliver to' : 'Add a new address'} narrow>
      {mode === 'list' ? <AddressList onAdd={() => setMode('add')} onDone={close} /> : <AddressForm onDone={close} onCancel={() => setMode('list')} />}
    </Sheet>
  );
}

function AddressList({ onAdd, onDone }: { onAdd: () => void; onDone: () => void }) {
  const { state, dispatch } = useStore();
  return (
    <div className="address-list">
      <fieldset>
        <legend className="sr-only">Saved addresses</legend>
        {state.addresses.map((a) => (
          <label key={a.id} className="address-option">
            <input
              type="radio"
              name="address"
              checked={state.selectedAddressId === a.id}
              onChange={() => dispatch({ type: 'address/select', id: a.id })}
            />
            <AddressCard address={a} />
          </label>
        ))}
      </fieldset>
      <div className="address-list__actions">
        <button type="button" className="btn" onClick={onAdd}>
          + Add a new address
        </button>
        <button type="button" className="btn btn--calm" onClick={onDone}>
          Deliver here
        </button>
      </div>
    </div>
  );
}

const FIELDS: (keyof AddressFields)[] = ['name', 'phone', 'line1', 'line2', 'pincode', 'city', 'state'];

function AddressForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { dispatch } = useStore();
  const toast = useToast();
  const [values, setValues] = useState<AddressFields>(EMPTY_ADDRESS);
  const [touched, setTouched] = useState<Partial<Record<keyof AddressFields, boolean>>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const errors: AddressErrors = validateAddress(values);
  const show = (k: keyof AddressFields) => (touched[k] ? errors[k] : undefined);

  const bind = (k: keyof AddressFields) => ({
    id: `addr-${k}`,
    value: values[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
    'aria-invalid': show(k) ? true : undefined,
    'aria-describedby': `addr-${k}-error`,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const firstInvalid = FIELDS.find((k) => errors[k]);
    if (firstInvalid) {
      setTouched(Object.fromEntries(FIELDS.map((k) => [k, true])));
      formRef.current?.querySelector<HTMLElement>(`#addr-${firstInvalid}`)?.focus();
      return;
    }
    dispatch({
      type: 'address/add',
      address: { ...values, phone: normalisePhone(values.phone), name: values.name.trim(), id: `addr-${Date.now()}` },
    });
    toast({ message: 'Address saved. Delivering there.' });
    onDone();
  };

  return (
    <form ref={formRef} className="address-form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="addr-name">Full name</label>
        <input className="input" autoComplete="name" {...bind('name')} />
        <FieldError id="addr-name-error" message={show('name')} />
      </div>
      <div className="field">
        <label htmlFor="addr-phone">Mobile number</label>
        <input className="input" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" {...bind('phone')} />
        <FieldError id="addr-phone-error" message={show('phone')} />
      </div>
      <div className="field">
        <label htmlFor="addr-line1">Flat, house no., building, street</label>
        <input className="input" autoComplete="address-line1" {...bind('line1')} />
        <FieldError id="addr-line1-error" message={show('line1')} />
      </div>
      <div className="field">
        <label htmlFor="addr-line2">Area or locality (optional)</label>
        <input className="input" autoComplete="address-line2" {...bind('line2')} />
      </div>
      <div className="address-form__row">
        <div className="field">
          <label htmlFor="addr-pincode">Pincode</label>
          <input className="input" inputMode="numeric" maxLength={6} autoComplete="postal-code" {...bind('pincode')} />
          <FieldError id="addr-pincode-error" message={show('pincode')} />
        </div>
        <div className="field">
          <label htmlFor="addr-city">City</label>
          <input className="input" autoComplete="address-level2" {...bind('city')} />
          <FieldError id="addr-city-error" message={show('city')} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="addr-state">State</label>
        <select className="select" {...bind('state')}>
          <option value="">Choose a state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <FieldError id="addr-state-error" message={show('state')} />
      </div>
      <fieldset className="address-form__type">
        <legend className="field__label">Save as</legend>
        {(['Home', 'Work', 'Other'] as const).map((t) => (
          <label key={t} className="chip-radio">
            <input type="radio" name="addr-type" checked={values.type === t} onChange={() => setValues((v) => ({ ...v, type: t }))} />
            {t}
          </label>
        ))}
      </fieldset>
      <div className="address-list__actions">
        <button type="button" className="btn" onClick={onCancel}>
          Back
        </button>
        <button type="submit" className="btn btn--calm">
          Save and deliver here
        </button>
      </div>
    </form>
  );
}
