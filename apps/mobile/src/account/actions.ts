/* The account loop's three doors. Task 18 replaces this body with the real
   sign-in; until then the buttons do nothing and nobody is signed in. */

export type AccountActions = {
  signedIn: boolean;
  apple: () => void;
  google: () => void;
  email: () => void;
};

const nothing = () => {};

export function useAccountActions(): AccountActions {
  return { signedIn: false, apple: nothing, google: nothing, email: nothing };
}
