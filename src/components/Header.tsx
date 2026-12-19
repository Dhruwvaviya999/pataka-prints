import { Link, NavLink } from 'react-router-dom';
import { useBag, useStore } from '../store/hooks';
import { Burst, Icon } from './Icon';
import { pluralise } from '../lib/format';

export function Header({ calm }: { calm: boolean }) {
  const { state } = useStore();
  const { totals } = useBag();
  const count = totals.itemCount;

  if (calm) {
    // Checkout: fewer distractions, a clear sense of progress and safety.
    return (
      <header className="header header--calm">
        <div className="container header__inner">
          <Link to="/" className="logo" aria-label="Pataka home">
            <Burst size={24} color="#1f2bff" />
            Pataka
          </Link>
          <ol className="steps" aria-label="Checkout progress">
            <li>Bag</li>
            <li aria-current="step">Address &amp; payment</li>
            <li>Done</li>
          </ol>
          <span className="secure-note">
            <Icon name="lock" size={16} /> Secure checkout
          </span>
        </div>
      </header>
    );
  }

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="logo" aria-label="Pataka home">
          <Burst size={26} />
          Pataka
        </Link>
        <nav className="header__nav" aria-label="Your stuff">
          <NavLink to="/wishlist" className="header__icon-link" aria-label={`Wishlist, ${pluralise(state.wishlist.length, 'print')}`}>
            <Icon name="heart" size={24} />
            {state.wishlist.length > 0 && (
              <span className="header__count" aria-hidden="true" key={`w${state.wishlist.length}`}>
                {state.wishlist.length}
              </span>
            )}
          </NavLink>
          <NavLink to="/bag" className="header__icon-link" aria-label={`Bag, ${pluralise(count, 'item')}`}>
            <Icon name="bag" size={24} />
            {count > 0 && (
              <span className="header__count" aria-hidden="true" key={`b${count}`}>
                {count}
              </span>
            )}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <p>
        Made with <span role="img" aria-label="love">❤️</span> by Dhruw
      </p>
    </footer>
  );
}
