"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";


export default function HomePage () {

  const [imageSrc, setImageSrc] = useState(null)
  const [capturing, setCapturing] = useState(false)
  const [recorderChunks, setRecorderChunks] = useState([])
  const [devices, setDevices] = useState([])
  const [facingMode, setfacingMode] = useState("enviroment")
  const webcamRef = useRef(null);
  const mediaRecorRef = useRef(null);

  const handleDevaices = useCallback((mediaDevices) => {
    setDevices(mediaDevices.filter(({ kind }) => kind === "videoinput"))
  }, [])

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then(handleDevaices)
  }, [])
  
  function capture() { 
    const imageSrc = webcamRef.current.getScreenshot();
    setImageSrc(imageSrc);
  }

  const handleStartCaptureClick = useCallback(() => {
    setCapturing(true);  
    mediaRecorRef.current = new MediaRecorder(webcamRef.current.stream, {
      mimeType: "video/webm"
    });
    mediaRecorRef.current.addEventListener("dataavailable", handleDataAvailable);
    
    mediaRecorRef.current.start();
    
  }, [webcamRef]) 

  const handleDataAvailable = useCallback(({ data }) => {
    if (data.size > 0) {
      setRecorderChunks((prev) => prev.concat(data));
    }
  }, [setRecorderChunks]);

  const handleStopCaptureClick = useCallback(() => {
    mediaRecorRef.current.stop();
    setCapturing(false);
  }, [mediaRecorRef, webcamRef]);

  const handleDownload = useCallback(() => {
    if (recorderChunks.length) {
      const blob = new Blob(recorderChunks, {
        type: "video/webm"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      document.body.appendChild(a);
      a.style = "display: none";
      a.href = url;
      a.download = "react-webcam-stream-capture.webm";
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setRecorderChunks([]);
    }}, [recorderChunks]);

  return(
    <div className="flex h-screen flex-col md:flex-row p-10 md:p-0 gap-y:2 items-center justify-center w-full gap-x-2">
      <div>
        <Webcam 
          audio={false} 
          height={360} 
          width={720}
          screenshotFormat="image/png"
          ref={webcamRef}
          videoConstraints={{ 
            width: 1080, 
            height: 1920, 
            facingMode:facingMode, 
            deviceId: selectedDevice
          }}
            
        />
          
              <button 
                className="bg-blue-500 text-white px-4 py-2 rounded mt-4 mr-4"
                onClick={capture}
              >Capture photo</button>
              <button 
                className="bg-blue-500 text-white px-4 py-2 rounded mt-4 mr-4"
                onClick={() =>
                setfacingMode(facingMode === "user" ? "enviroment" : "user")
                }
              > 
                Cambio de camara
              </button>
              {capturing ? (
                  <button 
                    className="bg-red-500 text-white px-4 py-2 rounded mt-4"
                    onClick={handleStopCaptureClick}
                  >
                    Stop Capture
                  </button>
                ) : (
                  <button 
                    className="bg-green-500 text-white px-4 py-2 rounded mt-4"
                    onClick={handleStartCaptureClick}
                  >
                    Start Capture
                  </button>
                )
              }

              {
                devices.length > 0 && (
                  <select 
                    onChange={(e) => {setSelectedDeviceId(e.target.value)}}
                    className="bg-gray-200 mt-4 p-2 rounded ml-2 text-black">
                    {devices.map((device, index) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Camera ${index + 1}`}
                      </option>
                    ))}
                  </select>
                )
              }
      </div>

        <div>
          {imageSrc && (
          <img src={imageSrc} alt="Captured" />
          )}

          {recorderChunks.length > 0 && (
            <video
              controls
              className="w-1/2 h-1/2 object-cover rounded-lg shadow-lg"
            >
              <source 
                src={URL.createObjectURL(
                  new Blob(recorderChunks, { type: "video/webm" })
                )} 
                type="video/webm"
              />
            </video>
          )}

          {
            recorderChunks.length > 0 && (
              <button 
                className="bg-green-500 text-white px-4 py-2 rounded mt-4"
                onClick={handleDownload}
              >
                Descargar
              </button>
            )
          }

          {recorderChunks.length > 0 && (
            <button 
              className="bg-red-500 text-white px-4 py-2 rounded mt-4"
              onClick={() => setRecorderChunks([])}
            >
              Limpiar
            </button>
            )
          }
        </div>      

      

    </div>

  )
}
