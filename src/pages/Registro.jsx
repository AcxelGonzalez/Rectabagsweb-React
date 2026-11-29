import { useState } from "react";

import { Link } from "react-router-dom";

import useTitulo from "../hooks/useTitulo";

import useAuth from "../hooks/useAuth";
import { fechaActualChile, validarFechaNacimiento } from "../utils/validaciones";

import "../css/style_login.css";

import {
    REGIONES,
    obtenerComunas
} from "../data/regionesComunas";

const FORMULARIO_INICIAL = {

    correo: "",
    nombre: "",
    apellido: "",
    fechaNacimiento: "",
    rut: "",
    telefono: "",
    contrasena: "",
    confirmarContrasena: "",
    region: "",
    comuna: "",
    direccion: "",
    terminos: false

};

function Registro() {
    // Lógica
    useTitulo('Registra tu cuenta | Rectabags');

    const {
        registrarUsuario
    } = useAuth();

    const [
        formulario,
        setFormulario
    ] = useState(
        FORMULARIO_INICIAL
    );

    const [
        mensaje,
        setMensaje
    ] = useState(null);

    function cambioFormulario(
        evento
    ) {

        const {
            name,
            type,
            checked,
            value
        } = evento.target;


        setFormulario(
            (valores) => ({
                ...valores,

                [name]:
                    type === "checkbox"
                        ? checked
                        : value,

                // Si cambia la región, la comuna elegida
                // ya no es válida y se borrara.
                ...(name === "region"
                    ? { comuna: "" }
                    : {})
            })
        );


        if (mensaje) {

            setMensaje(null);

        }

    }

    async function envio(
        evento
    ) {

        evento.preventDefault();


        if (
            formulario.contrasena !==
            formulario.confirmarContrasena
        ) {

            setMensaje({
                tipo: "danger",
                texto:
                    "Las contraseñas no coinciden."
            });

            return;

        }


        if (!formulario.terminos) {

            setMensaje({
                tipo: "danger",
                texto:
                    "Debes aceptar los términos y condiciones."
            });

            return;

        }


        const errorFecha = validarFechaNacimiento(formulario.fechaNacimiento);
        if (errorFecha) {
            setMensaje({ tipo: "danger", texto: errorFecha });
            return;
        }

        const resultado =
            await registrarUsuario(
                formulario
            );


        if (!resultado.ok) {

            setMensaje({
                tipo: "danger",
                texto:
                    resultado.mensaje
            });

            return;

        }


        setMensaje({
            tipo: "success",
            texto:
                resultado.mensaje +
                " Ya puedes iniciar sesión."
        });


        setFormulario(
            FORMULARIO_INICIAL
        );

    }

    // Render
    return (
        <section className="login-section d-flex align-items-center py-5">
            <div className="container">

                <div className="row mb-5 text-center">
                    <div className="col-12">
                        <h1 className="display-5 titulo-mono mb-2">El primer paso</h1>
                        <p className="fs-5 text-dark fw-light">Crea tu cuenta para poder comprar</p>
                    </div>
                </div>

                {/* formulario*/}
                <div className="row justify-content-center">
                    <div className="col-lg-7 col-md-9">
                        <div className="card border-0 shadow-sm p-4 p-md-5 rounded-4 bg-white">
                            <div className="card-body p-0">
                                
                                <h2 className="titulo-mono h3 mb-4 text-start">REGÍSTRATE</h2>

                                <form id="form-registro" onSubmit={envio}>

                                    {/* Correo */}
                                    <div className="mb-3">
                                        <label htmlFor="email" className="form-label small fw-semibold">Correo(*)</label>
                                        <input type="email" className="form-control rounded-3 border-secondary-subtle py-2"
                                            id="email" name="correo" maxLength={100} value={formulario.correo}
                                            onChange={cambioFormulario} required />
                                    </div>

                                    {/* Nombre y apellido */}
                                    <div className="row g-3 mb-3">
                                        <div className="col-md-6">
                                            <label htmlFor="nombre" className="form-label small fw-semibold">Nombre(*)</label>
                                            <input type="text" className="form-control rounded-3 border-secondary-subtle py-2"
                                                id="nombre" name="nombre" maxLength={50} value={formulario.nombre}
                                                onChange={cambioFormulario} required />
                                        </div>
                                        <div className="col-md-6">
                                            <label htmlFor="apellido" className="form-label small fw-semibold">Apellido(*)</label>
                                            <input type="text" className="form-control rounded-3 border-secondary-subtle py-2"
                                                id="apellido" name="apellido" maxLength={100} value={formulario.apellido}
                                                onChange={cambioFormulario} required />
                                        </div>
                                    </div>

                                    {/* Fecha de nacimiento */}
                                    <div className="mb-3">
                                        <label htmlFor="fecha-nacimiento" className="form-label small fw-semibold">
                                            Fecha de nacimiento (opcional)
                                        </label>
                                        <input type="date" className="form-control rounded-3 border-secondary-subtle py-2"
                                            id="fecha-nacimiento" name="fechaNacimiento" lang="es-CL"
                                            autoComplete="bday" max={fechaActualChile()} value={formulario.fechaNacimiento}
                                            onChange={cambioFormulario} />
                                    </div>

                                    {/* RUT y teléfono */}
                                    <div className="row g-3 mb-3">
                                        <div className="col-md-6">
                                            <label htmlFor="rut" className="form-label small fw-semibold">RUT(*)</label>
                                            <input type="text" className="form-control rounded-3 border-secondary-subtle py-2"
                                                id="rut" name="rut" placeholder="Ej: 123456785"
                                                value={formulario.rut} onChange={cambioFormulario} required />
                                        </div>
                                        <div className="col-md-6">
                                            <label htmlFor="telefono" className="form-label small fw-semibold">Teléfono(*)</label>
                                            <input type="tel" className="form-control rounded-3 border-secondary-subtle py-2"
                                                id="telefono" name="telefono" placeholder="+56 9 XXXX XXXX"
                                                value={formulario.telefono} onChange={cambioFormulario} required />
                                        </div>
                                    </div>

                                    {/* contraseñas */}
                                    <div className="row g-3 mb-4">
                                        <div className="col-md-6">
                                            <label htmlFor="password" className="form-label small fw-semibold">Contraseña(*)</label>
                                            <input type="password" className="form-control rounded-3 border-secondary-subtle py-2"
                                                id="password" name="contrasena" autoComplete="new-password"
                                                value={formulario.contrasena} onChange={cambioFormulario} required />
                                        </div>
                                        <div className="col-md-6">
                                            <label htmlFor="confirm-password" className="form-label small fw-semibold">
                                                Repita contraseña(*)
                                            </label>
                                            <input type="password" className="form-control rounded-3 border-secondary-subtle py-2"
                                                id="confirm-password" name="confirmarContrasena" autoComplete="new-password"
                                                value={formulario.confirmarContrasena} onChange={cambioFormulario} required />
                                        </div>
                                    </div>

                                    {/* Información opcional */}
                                    <div className="text-center border-top border-bottom border-warning-subtle py-2 mb-4">
                                        <span className="registro-ayuda-opcional small text-decoration-underline">
                                            La información a continuación no es obligatoria. Al registrarla ahora
                                            no será necesario hacerlo en el Checkout.
                                        </span>
                                    </div>

                                    {/* Región y comuna */}
                                    <div className="row g-3 mb-3">
                                        <div className="col-md-6">
                                            <label htmlFor="region" className="form-label small fw-semibold">Región</label>
                                            <select className="form-select rounded-3 border-secondary-subtle py-2"
                                                id="region" name="region" value={formulario.region}
                                                onChange={cambioFormulario}>
                                                <option value="">Selecciona una región</option>
                                                {REGIONES.map((region) => (
                                                    <option key={region.nombre} value={region.nombre}>
                                                        {region.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label htmlFor="comuna" className="form-label small fw-semibold">Comuna</label>
                                            <select className="form-select rounded-3 border-secondary-subtle py-2"
                                                id="comuna" name="comuna" value={formulario.comuna}
                                                onChange={cambioFormulario}
                                                disabled={!formulario.region}>
                                                <option value="">Selecciona una comuna</option>
                                                {obtenerComunas(formulario.region).map((comuna) => (
                                                    <option key={comuna} value={comuna}>
                                                        {comuna}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Dirección */}
                                    <div className="mb-4">
                                        <label htmlFor="direccion" className="form-label small fw-semibold">Dirección</label>
                                        <input type="text" className="form-control rounded-3 border-secondary-subtle py-2"
                                            id="direccion" name="direccion" maxLength={300} value={formulario.direccion}
                                            onChange={cambioFormulario} />
                                    </div>

                                    {/* Términos y condiciones */}
                                    <div className="form-check mb-4">
                                        <input type="checkbox" className="form-check-input border-dark rounded-1"
                                            id="terminos" name="terminos" checked={formulario.terminos}
                                            onChange={cambioFormulario} required />
                                        <label className="form-check-label small" htmlFor="terminos">
                                            Acepto los{' '}
                                            <Link to="/terminos-registro" target="_blank" rel="noopener noreferrer"
                                                className="text-dark text-decoration-underline">
                                                términos y condiciones
                                            </Link> (*)
                                        </label>
                                    </div>

                                    {/* Botón de registro */}
                                    <div className="text-center mt-4">
                                        <button type="submit" className="btn btn-dark rounded-3 px-4 py-2 titulo-mono fs-6">
                                            Crear cuenta
                                        </button>
                                    </div>

                                </form>

                                {mensaje && (

                                    <div
                                        className={`alert alert-${mensaje.tipo} mt-4 mb-0`}
                                        role="alert"
                                    >
                                        {mensaje.texto}
                                    </div>

                                )}
                                
                            </div>
                        </div>
                    </div>
                </div>

                {/* Enlace para iniciar sesión */}
                <div className="text-center mt-4">
                    <p className="fw-bold text-secondary">
                        ¿Ya tienes una cuenta? |{' '}
                        <Link to="/login" className="text-secondary text-decoration-none fw-normal">
                            Inicia sesión aquí.
                        </Link>
                    </p>
                </div>

            </div>
        </section>
    );
}

export default Registro;
