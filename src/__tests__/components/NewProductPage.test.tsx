import "../setup/matchers";
import { describe, it, expect, afterEach, beforeEach, mock } from "bun:test";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createContext } from "react";
import { mockNavigation } from "../utils/mock-next";
import { renderWithIntl } from "../utils/render";
import { axeViolations } from "../utils/axe";

/**
 * `/products/new` reached from a queued scan nobody could name (T7).
 *
 * The sync banner's "Ponle nombre" link carries the barcode and the queued
 * scan's id. Once the product exists, by whichever route, the queued scan has
 * its answer and must leave the queue — or the banner keeps asking for a name
 * the product already has.
 */

const discard = mock((_id: string) => {});
let lookupResult: {
  product: { id: string; name: string } | null;
  source: string;
};

mockNavigation({
  useSearchParams: () =>
    new URLSearchParams("barcode=8410000999999&pendingScan=op-scan"),
  usePathname: () => "/products/new",
});

mock.module("@/lib/offline/queue-context", () => ({
  WriteQueueContext: createContext(null),
  useWriteQueue: () => ({
    state: { pending: [], failed: [], status: "idle", full: false },
    enqueue: () => ({ ok: true, id: "op" }),
    drain: () => {},
    cancel: () => true,
    holdRemainingMs: () => 0,
    retry: () => {},
    discard,
    flush: async () => 0,
    purgeAll: () => {},
  }),
}));

mock.module("@/lib/trpc/client", () => ({
  api: {
    useUtils: () => ({
      inventory: { invalidate: async () => {} },
      shopping: { invalidate: async () => {} },
      product: {
        invalidate: async () => {},
        list: { invalidate: async () => {} },
        getByBarcode: { invalidate: async () => {} },
        suggestions: { invalidate: async () => {} },
      },
    }),
    product: {
      getByBarcode: { useQuery: () => ({ data: null }) },
      suggestions: {
        useQuery: () => ({
          data: {
            brands: ["Pascual"],
            categories: ["Lácteos"],
            units: ["unit"],
          },
        }),
      },
      scanBarcode: {
        useMutation: (callbacks: {
          onSuccess?: (result: unknown) => Promise<void>;
        }) => ({
          mutate: () => void callbacks.onSuccess?.(lookupResult),
          isPending: false,
        }),
      },
      create: {
        useMutation: (callbacks: {
          onError?: (error: { message: string }) => void;
        }) => ({
          mutate: (input: unknown) => {
            createCalls.push(input);
            if (createRefusal) callbacks.onError?.({ message: createRefusal });
          },
          isPending: false,
        }),
      },
    },
  },
}));

const createCalls: unknown[] = [];
let createRefusal: string | null = null;

const { default: NewProductPage } =
  await import("@/app/(dashboard)/products/new/page");

beforeEach(() => {
  discard.mockClear();
  createCalls.length = 0;
  createRefusal = null;
});

afterEach(cleanup);

describe("a queued scan named by looking it up", () => {
  it("leaves the queue when Open Food Facts makes the product", async () => {
    lookupResult = {
      product: { id: "p-new", name: "Galletas" },
      source: "openfoodfacts",
    };
    renderWithIntl(<NewProductPage />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Buscar en Open Food Facts" }),
    );

    expect(discard).toHaveBeenCalledWith("op-scan");
  });

  it("leaves the queue when the household already had it", async () => {
    lookupResult = {
      product: { id: "p-old", name: "Galletas" },
      source: "local",
    };
    renderWithIntl(<NewProductPage />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Buscar en Open Food Facts" }),
    );

    expect(discard).toHaveBeenCalledWith("op-scan");
  });

  it("stays queued when the lookup found nothing", async () => {
    // Still unnamed, so the question in the banner is still the right one.
    lookupResult = { product: null, source: "not_found" };
    renderWithIntl(<NewProductPage />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Buscar en Open Food Facts" }),
    );

    expect(discard).not.toHaveBeenCalled();
  });
});

describe("brand, category and unit", () => {
  it("offer what the household already uses, and take a new one as typed", async () => {
    renderWithIntl(<NewProductPage />);

    await userEvent.type(
      await screen.findByLabelText(/Nombre del producto/),
      "Atún claro",
    );
    await userEvent.click(screen.getByRole("combobox", { name: /Marca/ }));
    await userEvent.click(screen.getByRole("option", { name: "Pascual" }));
    // "Conservas" is not among the suggestions: it is simply the value.
    await userEvent.type(
      screen.getByRole("combobox", { name: /Categoría/ }),
      "Conservas",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Crear producto" }),
    );

    expect(createCalls).toHaveLength(1);
    expect(createCalls[0]).toMatchObject({
      name: "Atún claro",
      defaultUnit: "unit",
      brand: "Pascual",
      category: "Conservas",
    });
  });
});

it("names the barcode when the server refuses it as already taken", async () => {
  createRefusal = "That already exists";
  renderWithIntl(<NewProductPage />);

  await userEvent.type(
    await screen.findByLabelText(/Nombre del producto/),
    "Atún claro",
  );
  await userEvent.click(screen.getByRole("button", { name: "Crear producto" }));

  expect(
    screen.getAllByText(/Ese código de barras ya lo tiene otro producto/)
      .length,
  ).toBeGreaterThan(0);
});

it("passes axe at AAA", async () => {
  const { container } = renderWithIntl(<NewProductPage />);
  await screen.findByLabelText(/Nombre del producto/);
  expect(await axeViolations(container)).toBe("");
});
