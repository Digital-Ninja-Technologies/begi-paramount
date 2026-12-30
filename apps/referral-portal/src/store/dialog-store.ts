import { createStore } from "@tanstack/react-store";

export type DialogView =
  | "WITHDRAW_FORM"
  | "BANK_FORM"
  | "RECORD_PAYMENT"
  | "SET_COMMISSION"
  | "ADD_RULE"
  | null;

export interface DialogData {
  referralId?: string;
  ruleId?: string;
  referrerId?: string;
}

interface DialogState {
  isOpen: boolean;
  view: DialogView;
  data?: DialogData | null;
}

export const dialogStore = createStore<DialogState>({
  isOpen: false,
  view: null,
  data: null,
});

export const openDialog = (view: DialogView, data?: DialogData) => {
  dialogStore.setState((state) => ({
    ...state,
    isOpen: true,
    view,
    data: data ?? null,
  }));
};

export const closeDialog = () => {
  dialogStore.setState((state) => ({
    ...state,
    isOpen: false,
  }));
};

export const resetDialog = () => {
  dialogStore.setState((state) => ({
    ...state,
    view: null,
    data: null,
  }));
};
