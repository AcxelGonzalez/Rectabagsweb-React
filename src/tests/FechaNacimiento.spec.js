import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Registro from "../pages/Registro";
import Perfil from "../pages/Perfil";
import AdminUsuarioForm from "../pages/admin/AdminUsuarioForm";
import useAuth from "../hooks/useAuth";
import { leerMisCompras } from "../services/compraService";
import { validarFechaNacimiento, fechaActualChile } from "../utils/validaciones";

vi.mock("../hooks/useAuth", () => ({ default: vi.fn() }));
vi.mock("../services/compraService", () => ({ leerMisCompras: vi.fn(), colorEstado: () => "bg-secondary" }));

describe("fecha opcional y calendario chileno", () => {
    afterEach(() => { vi.useRealTimers(); });
    it.each([null, undefined, "", "2000-02-29", "1900-01-01"])("acepta %s sin exigir edad mínima", fecha => {
        expect(validarFechaNacimiento(fecha)).toBeNull();
    });
    it.each(["2023-02-29", "2000-13-01", "2000-04-31", "29/02/2000", "no-es-fecha"])("rechaza calendario o formato inválido %s", fecha => {
        expect(validarFechaNacimiento(fecha)).toBe("Ingresa una fecha de nacimiento válida.");
    });
    it("usa el día de Santiago aunque UTC ya esté en el día siguiente", () => {
        vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-30T01:00:00Z"));
        expect(fechaActualChile()).toBe("2026-11-29");
        expect(validarFechaNacimiento("2026-11-29")).toBeNull();
        expect(validarFechaNacimiento("2026-11-30")).toContain("no puede ser futura");
    });
});

describe("fecha de nacimiento en los formularios", () => {
    let nodo, raiz, auth;
    const usuario = { id: 2, nombre: "Ana", apellido: "Perez", correo: "ana@gmail.com", run: "123456785",
        rol: "CLIENTE", fechaNacimiento: "2000-02-29", direccion: "Calle 1", region: "Región Metropolitana", comuna: "Santiago" };
    beforeAll(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true; });
    afterAll(() => { delete globalThis.IS_REACT_ACT_ENVIRONMENT; });
    beforeEach(() => {
        auth = { usuarioActual: usuario, usuarios: [usuario], cargandoSesion: false,
            registrarUsuario: vi.fn().mockResolvedValue({ ok: true }), crearUsuario: vi.fn().mockResolvedValue({ ok: true }),
            actualizarPerfil: vi.fn().mockResolvedValue({ ok: true }), actualizarUsuario: vi.fn().mockResolvedValue({ ok: true }) };
        useAuth.mockReturnValue(auth); leerMisCompras.mockResolvedValue([]);
        nodo = document.createElement("div"); document.body.appendChild(nodo); raiz = createRoot(nodo);
    });
    afterEach(async () => { await act(async () => raiz.unmount()); nodo.remove(); });
    async function renderizar(Componente, ruta, path) {
        await act(async () => raiz.render(React.createElement(MemoryRouter, { initialEntries: [ruta] },
            React.createElement(Routes, null,
                React.createElement(Route, { path, element: React.createElement(Componente) }),
                React.createElement(Route, { path: "/admin/usuarios", element: React.createElement("p", null, "LISTADO") })))));
    }
    async function cambiar(nombre, valor) {
        const control = nodo.querySelector(`[name="${nombre}"]`);
        const propiedad = control.type === "checkbox" ? "checked" : "value";
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, propiedad).set.call(control, valor);
        await act(async () => control.dispatchEvent(new Event("input", { bubbles: true })));
    }
    async function enviar() {
        await act(async () => nodo.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
    }
    it("registro ofrece fecha opcional y bloquea una futura antes de enviar", async () => {
        await renderizar(Registro, "/registro", "/registro");
        const campo = nodo.querySelector('[name="fechaNacimiento"]');
        expect(campo.required).toBe(false); expect(campo.max).toBe(fechaActualChile());
        // Se marca mediante clic para activar el evento onChange de React.
        await act(async () => nodo.querySelector('[type="checkbox"]').click());
        await cambiar("fechaNacimiento", "2999-01-01"); await enviar();
        expect(auth.registrarUsuario).not.toHaveBeenCalled();
        expect(nodo.textContent).toContain("La fecha de nacimiento no puede ser futura.");
    });
    it("perfil muestra el día guardado, lo carga para editar y permite borrarlo", async () => {
        await renderizar(Perfil, "/perfil", "/perfil");
        expect(nodo.textContent).toContain("29/02/2000");
        await act(async () => Array.from(nodo.querySelectorAll("button")).find(b => b.textContent === "Editar perfil").click());
        expect(nodo.querySelector('[name="fechaNacimiento"]').value).toBe("2000-02-29");
        await cambiar("fechaNacimiento", ""); await enviar();
        expect(auth.actualizarPerfil).toHaveBeenCalledWith(expect.objectContaining({ fechaNacimiento: "" }));
    });
    it("edición administrativa conserva los demás datos al modificar la fecha", async () => {
        await renderizar(AdminUsuarioForm, "/admin/usuarios/2/editar", "/admin/usuarios/:id/editar");
        expect(nodo.querySelector('[name="fechaNacimiento"]').value).toBe("2000-02-29");
        await cambiar("fechaNacimiento", "2001-12-31"); await enviar();
        expect(auth.actualizarUsuario).toHaveBeenCalledWith(2, expect.objectContaining({ fechaNacimiento: "2001-12-31", direccion: "Calle 1", correo: usuario.correo }));
    });
    it("alta administrativa permite fecha vacía y rechaza una futura", async () => {
        await renderizar(AdminUsuarioForm, "/admin/usuarios/nuevo", "/admin/usuarios/nuevo");
        expect(nodo.querySelector('[name="fechaNacimiento"]').required).toBe(false);
        for (const [nombre, valor] of Object.entries({ run: "123456785", correo: usuario.correo, contrasena: "Clave123" })) await cambiar(nombre, valor);
        await cambiar("fechaNacimiento", "2999-01-01"); await enviar();
        expect(auth.crearUsuario).not.toHaveBeenCalled();
        expect(nodo.querySelector('[role="alert"]').textContent).toContain("no puede ser futura");
    });
});
