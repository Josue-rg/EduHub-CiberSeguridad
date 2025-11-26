import React from "react";
import "../Admin.css";

const ModalRequest = ({isOpen, onClose}) => {
    

    if(!isOpen) return null;

    return(
        <div className="modal-overlay">
        <div className="modal-content-register">
            <div className="RegistrarInstructor">
                <div className="cerrarX">
                    <div>
                        <h2 className="h2-registarInstructor">Solicitudes</h2>
                     </div>
                      <div>
                        <button onClick={onClose} className="btnx"> X</button>
                    </div>
                </div>
                
                <button className="btnRegistarInstructor">Aceptar</button>

            </div>

        </div>
    </div>
    );
};

export default ModalRequest;