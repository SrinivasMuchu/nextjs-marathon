

"use client";
import { allowedFilesList, CAD_CONVERTER_EVENT, IMAGEURLS } from "@/config";
import Image from "next/image";
import React, { useRef, useState, useEffect } from "react";
import styles from '../CadHomeDesign/CadHome.module.css'
import heroStyles from '../CadHomeDesign/CadViewerHero.module.css'
import homeStyles from '@/Components/HomePages/HomeLandingNew/HomeHero.module.css'
import pairStyles from './StepTo3dmHero.module.css'
import { toast } from "react-toastify";
import axios from 'axios'
import { BASE_URL, CAD_INPUT_FILES_BUCKET } from '@/config';
import { usePathname } from "next/navigation";
import { useContext } from 'react';
import CadUploadDropDown, { needsSourceUnits } from './CadUploadDropDown'
import { contextState } from "@/Components/CommonJsx/ContextProvider";
import { useParams } from 'next/navigation';
import CadFileNotifyPopUp from "@/Components/CommonJsx/CadFileNotifyPopUp";
import { unstable_useId } from "@mui/material";
import CadFileLimitExceedPopUp from "@/Components/CommonJsx/CadFileLimitExceedPopUp";
import CadFileNotifyInfoPopUp from "@/Components/CommonJsx/CadFileNotifyInfoPopUp";
import { convertedFiles, sendClarityEvent, sendGAtagEvent, textLettersLimit } from "@/common.helper";
import { getUniquePairPage } from '@/data/converterPairUniquePages';
import { CONVERTER_HUB_PAGE } from '@/data/converterHubPage';
import { useRouter } from "next/navigation";
import UserLoginPupUp from '@/Components/CommonJsx/UserLoginPupUp';
import { Upload, X, FileText } from "lucide-react";
import { cadConverterStatusPath, saveCadConverterJobPreview } from "@/lib/cadConverterRoutes";
import {
    hideConverterLoadingOverlay,
    persistConverterLoadingOverlay,
    shouldPersistConverterLoadingOverlay,
    showConverterLoadingOverlay,
} from "@/lib/converterLoadingOverlay";
import { useConsumeHomeFile } from "@/Components/HomePages/HomeLandingNew/useConsumeHomeFile";

const INPUT_FORMAT_ALIASES = {
    step: [".step", ".stp"],
    iges: [".iges", ".igs"],
    brep: [".brep", ".brp"],
};

function formatSelectedFileSize(bytes) {
    const size = Number(bytes);
    if (!Number.isFinite(size) || size <= 0) return "";
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function parsePairFromConversionParams(convert, conversionParams) {
    if (!convert || !conversionParams) return { from: '', to: '' };
    const segment = String(conversionParams).split('/').filter(Boolean).pop() || String(conversionParams);
    const extracted = segment.replace(/^convert-/, '').split(/-to-|_to_|_/i);
    const from = (extracted[0] || '').replace(/\.\w+$/, '').toLowerCase();
    const to = (extracted[1] || '').replace(/\.\w+$/, '').toLowerCase();
    return { from, to };
}

function getSamplePrompt(from, isConverterHero, conversionParams) {
    if (!isConverterHero) return 'Don’t have a file? Try one of these samples:';
    const uniquePage = getUniquePairPage(conversionParams);
    if (uniquePage?.samplePrompt) return uniquePage.samplePrompt;
    return CONVERTER_HUB_PAGE.samplePrompt;
}

function getSampleButtonLabel(file, conversionParams) {
    const uniquePage = getUniquePairPage(conversionParams);
    if (uniquePage?.sampleCta) return uniquePage.sampleCta;
    if (uniquePage) return file?.name;
    const format = String(file?.format || '').toLowerCase();
    const useCase = CONVERTER_HUB_PAGE.sampleUseCases[format];
    if (useCase) return `${file.name} · ${useCase}`;
    return file?.name;
}

function CadFileConversionWrapper({ children, convert, conversionParams, designVariant, heroFormatsLine, preferredOutput }) {
    const fileInputRef = useRef(null);
    const [s3Url, setS3Url] = useState('');
    const [isSampleFile, setIsSampleFile] = useState(false);
    const [baseName, setBaseName] = useState('');
    const [folderId, setFolderId] = useState('');
    const [checkLimit, setCheckLimit] = useState(false);
    const [uploading, setUploading] = useState(false)
    const [loading, setLoading] = useState(false)
    // const [allowedFormats, setAllowedFormats] = useState([".step", ".stp", ".stl", ".ply", ".off", ".igs", ".iges", ".brp", ".brep"])
    const pathname = usePathname();
    const [uploadingMessage, setUploadingMessage] = useState('');
    const [disableSelect, setDisableSelect] = useState(false)
    const [fileConvert, setFileConvert] = useState('');
    const [isApiSlow, setIsApiSlow] = useState(false);
    const initialPair = parsePairFromConversionParams(convert, conversionParams);
    const [selectedFileFormate, setSelectedFileFormate] = useState(initialPair.to || '');
    const { setFile, allowedFormats, setAllowedFormats,user } = useContext(contextState);
    const [routeFormatsReady, setRouteFormatsReady] = useState(false);
    const incomingFileHandlerRef = useRef(null);
    useConsumeHomeFile((incoming) => {
        incomingFileHandlerRef.current?.(incoming);
    }, routeFormatsReady);
    const maxFileSizeMB = 300; // Max file size in MB
    const [uploadProgressPercent, setUploadProgressPercent] = useState(null);
    const [dropOver, setDropOver] = useState(false);
    const [progressPercent, setProgressPercent] = useState(null);
    const [conversionSteps, setConversionSteps] = useState(null);
    const partLoadedByIndexRef = useRef([]);
    const folderIdRef = useRef('');
    const [toFormate, setToFormate] = useState(initialPair.to ? [initialPair.to] : '');
    const [verifyEmail, setVerifyEmail] = useState('');
    const [closeNotifyInfoPopUp, setCloseNotifyInfoPopUp] = useState(false);
  const router = useRouter();
    const [fromFormate, setFromFormate] = useState(initialPair.from)
    // Units of a mesh upload (STL/OBJ/PLY/OFF) going to STEP/IGES/BREP.
    const [sourceUnits, setSourceUnits] = useState('mm')
    const librarySourceLoadedRef = useRef('');
    // File picked before sign-in; converted once the user signs in, without picking it again.
    const pendingFileRef = useRef(null);
    // Bumped on sign-in so the library ?source= effect retries the conversion.
    const [signInCount, setSignInCount] = useState(0);

    // Clarity: tag sessions that land on the converter
    useEffect(() => {
        sendClarityEvent("converter_visit", { converter_funnel: "visit" });
    }, []);

    useEffect(() => {
        if (verifyEmail) sendClarityEvent("signin_wall_shown", { signin_source: "converter" });
    }, [verifyEmail]);

    // Debugging: Log the full pathname
    useEffect(() => {
        if (!convert) {
            // General converter: shared CAD/mesh formats plus drawings.
            setAllowedFormats([...allowedFilesList, ".dwg", ".dxf"])
            setRouteFormatsReady(true);
            return
        }


        let formatsSegment = '';
        if (conversionParams && typeof conversionParams === 'string') {
            formatsSegment = conversionParams.split('/').filter(Boolean).pop() || conversionParams;
        } else {
            const pathSegments = pathname.split('/').filter(Boolean);
            formatsSegment = pathSegments.at(-1) ?? '';
            // New URL shape: /tools/convert-step-to-stl → use "step-to-stl" for from/to
            if (formatsSegment.startsWith('convert-')) {
                formatsSegment = formatsSegment.slice(8);
            }
        }

        let from = "", to = "";

        if (formatsSegment) {
            const extracted = formatsSegment.split(/-to-|_to_|_/i);

            if (extracted.length === 2) {
                [from, to] = extracted;
            } else if (extracted.length === 1) {
                from = extracted[0];
            }
        }

        // Clean up extensions
        from = from.replace(/\.\w+$/, '');
        to = to.replace(/\.\w+$/, '');

        const formats = INPUT_FORMAT_ALIASES[from] || (from ? [`.${from}`] : []);
        const toFormats = to ? [`${to}`] : [];
      
        setFromFormate(from)
        setAllowedFormats(formats);
        setToFormate(toFormats)
        if (toFormats.length === 1) {
            setSelectedFileFormate(toFormats[0]);
        }
        setRouteFormatsReady(true);
    }, [pathname, convert, conversionParams]);

    // Prefill / auto-start converter from library design (?source=designId)
    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const sourceId = String(new URLSearchParams(window.location.search).get('source') || '').trim();
        if (!sourceId || !/^[a-f0-9]{24}$/i.test(sourceId)) return undefined;
        if (librarySourceLoadedRef.current === sourceId) return undefined;
        if (fileConvert || s3Url) return undefined;
        // Wait until route formats are resolved for convert-pair pages
        if (convert && (!allowedFormats || !allowedFormats.length)) return undefined;

        const output =
            (Array.isArray(toFormate) && toFormate[0]) ||
            selectedFileFormate ||
            '';
        // Auto-start when we know the target format (convert-X-to-Y pages)
        if (!output) return undefined;

        let cancelled = false;
        librarySourceLoadedRef.current = sourceId;

        (async () => {
            try {
                if (!localStorage.getItem('is_verified')) {
                    setVerifyEmail(true);
                    librarySourceLoadedRef.current = '';
                    return;
                }
                const { startLibraryFormatConversion } = await import('@/api/librarySourceApi');
                const result = await startLibraryFormatConversion({
                    designId: sourceId,
                    outputFormat: output,
                });
                if (cancelled) return;
                router.push(result.statusPath);
            } catch (err) {
                librarySourceLoadedRef.current = '';
                if (err?.code === 'AUTH_REQUIRED') {
                    setVerifyEmail(true);
                } else if (err?.code === 'LIMIT_EXCEEDED') {
                    setCheckLimit(true);
                } else {
                    toast.error(err?.message || 'Could not start library conversion.');
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [convert, allowedFormats, toFormate, selectedFileFormate, fileConvert, s3Url, router, signInCount]);

    useEffect(() => {
        if (!preferredOutput || convert) return;
        const normalized = String(preferredOutput).replace(/^\./, "").toLowerCase();
        if (!normalized) return;
        setSelectedFileFormate(normalized);
    }, [preferredOutput, convert]);



    // useEffect(() => {
    //     if ( cadFile) {
    //         formateAcceptor(cadFile);
    //     }
    // }, [type, cadFile]);
    // const formateAcceptor = (cadFile) => {
    //     if (cadFile === 'step') {
    //         setAllowedFormats([".step", ".stp"])
    //     }
    //     if (cadFile === 'iges') {
    //         setAllowedFormats([".igs", ".iges"])
    //     }
    //     if (cadFile === 'stl') {
    //         setAllowedFormats([".stl"])
    //     }
    //     if (cadFile === 'ply') {
    //         setAllowedFormats([".ply"])
    //     }
    //     if (cadFile === 'off') {
    //         setAllowedFormats([".off"])
    //     }
    //     if (cadFile === 'brep') {
    //         setAllowedFormats([".brp", ".brep"])
    //     }
    // }


    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        validateAndProcessFile(file);
    };

    const handleDrop = (event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        validateAndProcessFile(file);
    };

    useEffect(() => {
        folderIdRef.current = folderId;
    }, [folderId]);

    const handleCancelConversion = () => {
        hideConverterLoadingOverlay();
        setLoading(false);
        setUploading(false);
        setUploadingMessage('');
        setFolderId('');
        setProgressPercent(null);
        setConversionSteps(null);
        setUploadProgressPercent(null);
    };

    useEffect(() => {
        router.prefetch("/cad-convertor");
    }, [router]);

    useEffect(() => {
        if (!loading) return;
        showConverterLoadingOverlay({
            uploadingMessage,
            uploadProgressPercent: uploadProgressPercent ?? undefined,
            progressPercent: progressPercent ?? undefined,
            conversionSteps,
            fileName: fileConvert?.name,
            outputFormat: selectedFileFormate,
            fileSize: fileConvert?.size,
            isSampleFile,
            onCancel: handleCancelConversion,
        });
    }, [
        loading,
        uploadingMessage,
        uploadProgressPercent,
        progressPercent,
        conversionSteps,
        fileConvert,
        selectedFileFormate,
        isSampleFile,
    ]);

    useEffect(() => {
        return () => {
            if (shouldPersistConverterLoadingOverlay()) return;
            hideConverterLoadingOverlay();
        };
    }, []);
    const validateAndProcessFile = async (file) => {
        if(!localStorage.getItem('is_verified')) {
            if (file) pendingFileRef.current = file;
            toast.error("Please verify your email to upload files.");
            setVerifyEmail(true);
            // router.push('/dashboard?cad_type=USER_PROFILE')
            return
        }
        if (!file) return;

        setIsSampleFile(false);
        const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
        const fileSizeMB = file.size / (1024 * 1024); // Convert bytes to MB
        if (fileSizeMB < 5) {
            sendGAtagEvent({ event_name: 'converter_file_upload_under_5mb', event_category: CAD_CONVERTER_EVENT });
        } else if (fileSizeMB < 10) {
            sendGAtagEvent({ event_name: 'converter_file_upload_5_10mb', event_category: CAD_CONVERTER_EVENT });
        } else if (fileSizeMB < 50) {
            sendGAtagEvent({ event_name: 'converter_file_upload_10_50mb', event_category: CAD_CONVERTER_EVENT });
        } else if (fileSizeMB < 100) {
            sendGAtagEvent({ event_name: 'converter_file_upload_50_100mb', event_category: CAD_CONVERTER_EVENT });
        } else if (fileSizeMB < 200) {
            sendGAtagEvent({ event_name: 'converter_file_upload_100_200mb', event_category: CAD_CONVERTER_EVENT });
        } else if (fileSizeMB < 300) {
            sendGAtagEvent({ event_name: 'converter_file_upload_200_300mb', event_category: CAD_CONVERTER_EVENT });
        } else {
            sendGAtagEvent({ event_name: 'converter_file_upload_size_exceeded', event_category: CAD_CONVERTER_EVENT, format_in: fileExtension.replace('.', ''), size_mb: Math.round(fileSizeMB) });
        }
        if (!allowedFormats.includes(fileExtension)) {
            toast.error("❌ Invalid file format! Please upload a supported 3D file.");
            return;
        }

        if (fileSizeMB > maxFileSizeMB) {
            toast.error(`⚠️ File size too large! Maximum allowed size is ${maxFileSizeMB}MB.`);
            return;
        }


    
        setDisableSelect(false)
        setFileConvert(file)
        setUploading(true)



        // handleFile(file)
        // await saveFileToIndexedDB(file);


    };
    incomingFileHandlerRef.current = validateAndProcessFile;

    const handleDragOver = (event) => {
        event.preventDefault();
    };

    const checkingCadFileUploadLimitExceed = async (file, s3Url) => {
        if (s3Url && isSampleFile) {
            setLoading(true)
            showConverterLoadingOverlay({
                uploadingMessage: uploadingMessage || 'PENDING',
                fileName: fileConvert?.name,
                outputFormat: selectedFileFormate,
                fileSize: fileConvert?.size,
                isSampleFile,
                onCancel: handleCancelConversion,
            });
            await CadFileConversion(s3Url)
            return
        }

        if (s3Url && !isSampleFile) {
            try {
                const response = await axios.get(`${BASE_URL}/v1/cad/validate-operations`,
                    {
                        headers: {
                            "user-uuid": localStorage.getItem("uuid"),
                        }
                    }
                )
                if (response.data.meta.success) {
                    setLoading(true)
                    showConverterLoadingOverlay({
                        uploadingMessage: uploadingMessage || 'PENDING',
                        fileName: fileConvert?.name,
                        outputFormat: selectedFileFormate,
                        fileSize: fileConvert?.size,
                        isSampleFile: false,
                        onCancel: handleCancelConversion,
                    });
                    await CadFileConversion(s3Url)
                } else {
                    setCheckLimit(true)
                }
            } catch (error) {
                console.error("Error checking file upload limit:", error);
            }
            return
        }

        try {

                const response = await axios.get(`${BASE_URL}/v1/cad/validate-operations`,
                    {
                        headers: {
                            "user-uuid": localStorage.getItem("uuid"), // Moved UUID to headers for security

                        }
                    }
                )
                if (response.data.meta.success) {
                    handleFileConvert(file)
                } else {
                    setCheckLimit(true)
                 
                }
            }
            catch (error) {
                console.error("Error checking file upload limit:", error);
            }

    }
    useEffect(() => {
        if(!uploadingMessage|| uploadingMessage==='COMPLETED'|| uploadingMessage === 'UPLOADINGFILE') return;
        const slowApiTimer = setTimeout(() => {
         
            if ( !localStorage.getItem('is_verified')) {
             
                setIsApiSlow(true);
            }
        }, 10000);
    
        // ✅ Cleanup on unmount
        return () => clearTimeout(slowApiTimer);
    }, [uploadingMessage]);
    const handleFileConvert = async (file, s3Url) => {
        if (s3Url) {
            
            await CadFileConversion(s3Url)
        } else {
            const fileSizeMB = file.size / (1024 * 1024); // Size in MB
            sendGAtagEvent({ event_name: 'converter_file_upload_start', event_category: CAD_CONVERTER_EVENT })
            sendClarityEvent("converter_upload_started", { converter_funnel: "upload_started" });
            try {
                setDisableSelect(false)
                setLoading(true)
                setUploadingMessage('UPLOADINGFILE')
                setUploadProgressPercent(0)
                showConverterLoadingOverlay({
                    uploadingMessage: 'UPLOADINGFILE',
                    uploadProgressPercent: 0,
                    fileName: file?.name,
                    outputFormat: selectedFileFormate,
                    fileSize: file?.size,
                    isSampleFile,
                    onCancel: handleCancelConversion,
                });
                const headers = {
                    "user-uuid": localStorage.getItem("uuid"),
                };
                // const slowApiTimer = setTimeout(() => {
                //     console.log('API is slow');
                //     if (!localStorage.getItem('user_access_key') || !localStorage.getItem('user_email')) {
                //         console.log(isApiSlow, 'isApiSlow')
                //         setIsApiSlow(true);
                //     } else {
                //         setCloseNotifyInfoPopUp(true);
                //     }
                //     console.log("API is slow, showing notification.");
                // }, 10000);

                const preSignedURL = await axios.post(
                    `${BASE_URL}/v1/cad/get-next-presigned-url`,
                    {
                        bucket_name: CAD_INPUT_FILES_BUCKET,
                        file: file.name,
                        category: "designs_upload",
                        cad_input_type: "converter",
                        filesize: fileSizeMB
                    },
                    {
                        headers
                    }
                );

                // clearTimeout(slowApiTimer);
                if (
                    preSignedURL.data.meta.code === 200 &&
                    preSignedURL.data.meta.message === "SUCCESS" &&
                    preSignedURL.data.data.url
                ) {
                    if (preSignedURL.data.data.is_mutipart) {
                        await multiUpload(preSignedURL.data.data, file, { "user-uuid": localStorage.getItem("uuid") }, fileSizeMB);
                    } else {
                        await simpleUpload(preSignedURL.data.data, file, fileSizeMB)
                        // await CadFileConversion(preSignedURL.data.data.url)
                    }

                } else {
                    sendGAtagEvent({ event_name: 'converter_file_upload_error', event_category: CAD_CONVERTER_EVENT, reason: 'signed_url', format_in: fileExtension.replace('.', ''), size_mb: Math.round(fileSizeMB) })
                    toast.error("⚠️ Error generating signed URL.");
                    hideConverterLoadingOverlay();
                    setLoading(false);
                    setUploadProgressPercent(null)

                }
            } catch (e) {
                sendGAtagEvent({ event_name: 'converter_file_upload_error', event_category: CAD_CONVERTER_EVENT, reason: String(e?.message || 'upload_failed').slice(0, 100), format_in: fileExtension.replace('.', ''), size_mb: Math.round(fileSizeMB) })
                console.error(e);
                  hideConverterLoadingOverlay();
                  setLoading(false);
                  setUploadProgressPercent(null)

            }
        }

    };

    const CadFileConversion = async (url) => {
        try {
            sendGAtagEvent({
                event_name: `converter_file_${fileConvert.name.slice(fileConvert.name.lastIndexOf(".")).toLowerCase()}_${selectedFileFormate}`,
                event_category: CAD_CONVERTER_EVENT,
                format_in: fileConvert.name.split('.').pop().toLowerCase(),
                format_out: String(selectedFileFormate || '').replace('.', '').toLowerCase(),
                size_mb: Math.round((fileConvert.size || 0) / (1024 * 1024)),
            })
          
            const response = await axios.post(
                `${BASE_URL}/v1/cad/file-conversion`,
                {
                    s3_link: url,
                    sample_file: isSampleFile,
                    input_format: fileConvert.name.split('.').pop(),
                    output_format: selectedFileFormate,
                    file_name: fileConvert.name,
                    input_file_size_bytes: fileConvert.size,
                    uuid: localStorage.getItem('uuid'),
                    ...(needsSourceUnits(fileConvert.name.split('.').pop(), selectedFileFormate)
                        ? { source_units: sourceUnits }
                        : {}),
                }, {
                headers: {
                    "user-uuid": localStorage.getItem("uuid"), // Moved UUID to headers for security

                }
            }

            );

            // /design-view
            if (response.data.meta.success) {
                const jobId = response.data.data;
                setFolderId(jobId);
                saveCadConverterJobPreview({
                    fileId: String(jobId),
                    fileName: fileConvert?.name || "",
                    outputFormat: selectedFileFormate || "",
                    fileSize: fileConvert?.size || null,
                    isSampleFile: Boolean(isSampleFile),
                });
                setUploadingMessage("PENDING");
                setUploadProgressPercent(null);
                persistConverterLoadingOverlay();
                router.push(cadConverterStatusPath(jobId));
            } else {
                hideConverterLoadingOverlay();
                setLoading(false);
                setUploadingMessage('FAILED');
                toast.error(response.data.meta.message)

            }
            // await clearIndexedDB()
        } catch (error) {
            console.log(error)
            hideConverterLoadingOverlay();
            setLoading(false);
            setUploadingMessage('FAILED');
        }
    }
    async function multiUpload(data, file, headers, fileSizeMB) {
        partLoadedByIndexRef.current = Array.from({ length: data.total_parts }, () => 0);
        setUploadProgressPercent(0);

        const parts = [];

        for (let i = 0; i < data.total_parts; i++) {
            const start = i * data.part_size;
            const end = Math.min(start + data.part_size, file.size);
            const part = file.slice(start, end); // FIXED: Use `slice` for binary data

           

            parts.push(uploadPart(i, part, data, file));
        }

        try {
            const uploadedParts = await Promise.all(parts);
            setUploadProgressPercent(100);
            await completeMultipartUpload(data, uploadedParts, headers, fileSizeMB);
         
        } catch (error) {
            console.error('Error uploading parts:', error);
            setUploadProgressPercent(null);
            throw error;
        }
    }

    const uploadPart = async (partNumber, part, data, file) => {
        try {
            const { url } = data.url[partNumber]; // Get correct presigned URL
          

            const result = await axios.put(url, part, {
                headers: file.type ? { "Content-Type": file.type } : {},
                onUploadProgress: (ev) => {
                    partLoadedByIndexRef.current[partNumber] = ev.loaded;
                    const sum = partLoadedByIndexRef.current.reduce((a, b) => a + b, 0);
                    const pct = file.size
                        ? Math.min(100, Math.round((sum / file.size) * 100))
                        : 0;
                    setUploadProgressPercent(pct);
                },
            });

        
            const etag = result.headers["etag"] || result.headers["ETag"]; // Fix header extraction
         
            return { ETag: etag, PartNumber: partNumber + 1 };
        } catch (error) {
            console.error(`Error uploading part ${partNumber + 1}:`, error);
            throw error;
        }
    };

    const completeMultipartUpload = async (data, parts, headers, fileSizeMB) => {
     
        try {

            setUploadingMessage('UPLOADINGFILE')
            const file = {
                key: data.key,
                upload_id: data.upload_id,
                parts: parts,
            };

            const preSignedURL = await axios.post(
                `${BASE_URL}/v1/cad/get-next-presigned-url`,
                { bucket_name: CAD_INPUT_FILES_BUCKET, file, category: "complete_mutipart", cad_input_type: "converter", filesize: fileSizeMB },
                {
                    headers: {
                        "user-uuid": localStorage.getItem("uuid"), // Moved UUID to headers for security

                    }
                }
            );

            if (preSignedURL.data.meta.code === 200 && preSignedURL.data.meta.message === "SUCCESS") {
             

                // Ensure `CadFileConversion` is called correctly

                setUploading(true)
                sendGAtagEvent({ event_name: 'converter_file_upload_success', event_category: CAD_CONVERTER_EVENT })
                await CadFileConversion(preSignedURL.data.data.Location)

                setS3Url(preSignedURL.data.data.Location)
                return true;
            }
        } catch (error) {
            console.error("Error completing multipart upload:", error);

        }
    };

    async function simpleUpload(data, file) {
        setUploadingMessage('UPLOADINGFILE')
        setUploadProgressPercent(0)
        const result = await axios.put(data.url, file, {
            headers: file.type ? { "Content-Type": file.type } : {},
            onUploadProgress: (ev) => {
                if (!file.size) return;
                const total = ev.total || file.size;
                const pct = Math.min(100, Math.round(((ev.loaded ?? 0) / total) * 100));
                setUploadProgressPercent(pct);
            },
        });
        setUploadProgressPercent(100)
        setUploading(true)
        
            sendGAtagEvent({ event_name: 'converter_file_upload_success', event_category: CAD_CONVERTER_EVENT })
        
        await CadFileConversion(data.url)


      
    }
    const handleSampleFileUpload = (file) => {
        sendGAtagEvent({ event_name: 'converter_sample_file_clicked', event_category: CAD_CONVERTER_EVENT })
        setFileConvert({ name: file.name })
        setDisableSelect(false)
        setS3Url(file.url)
        setIsSampleFile(true)

        setUploading(true)
    }

    const clearSelectedFile = () => {
        setUploading(false);
        setFileConvert('');
        setS3Url('');
        setIsSampleFile(false);
        setDisableSelect(false);
        setUploadingMessage('');
        setFolderId('');
        setBaseName('');
        setUploadProgressPercent(null);
        if (!toFormate || (Array.isArray(toFormate) && !toFormate.length)) {
            setSelectedFileFormate('');
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const isStep3dm = designVariant === 'step3dmHero';
    const isModernHero = designVariant === 'converterHero' || designVariant === 'stepToStlHero' || isStep3dm;
    const sampleFile = convertedFiles.find((sample) => (
        !convert || !fromFormate || sample.format === fromFormate.toLowerCase()
    ));

    return (
        <>
         <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                zIndex: 9999,
                pointerEvents: (verifyEmail || checkLimit ) ? 'auto' : 'none', // allow clicks when popup is open
                // display: 'flex',
                // alignItems: 'center',
                // justifyContent: 'center'
            }}>
                 {/* {closeNotifyInfoPopUp && <CadFileNotifyInfoPopUp cad_type={'CAD_CONVERTER'}
                setClosePopUp={setCloseNotifyInfoPopUp} />} */}
            {checkLimit && <CadFileLimitExceedPopUp setCheckLimit={setCheckLimit} />}
            {isApiSlow && <CadFileNotifyPopUp setIsApiSlow={setIsApiSlow} cad_type={'CAD_CONVERTER'}/>}
            {verifyEmail && (
                <UserLoginPupUp
                    onClose={() => {
                        pendingFileRef.current = null;
                        setVerifyEmail(false);
                    }}
                    onSuccess={() => {
                        setVerifyEmail(false);
                        setSignInCount((n) => n + 1);
                        const file = pendingFileRef.current;
                        pendingFileRef.current = null;
                        if (file) validateAndProcessFile(file);
                    }}
                />
            )}
            </div>
        {loading ? null :
        <>
           
            {(!isApiSlow || !checkLimit) && <>
                <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: "none" }}
                    accept={(allowedFormats?.length ? allowedFormats : (fromFormate ? [`.${fromFormate}`] : [])).join(", ")}
                    onChange={handleFileChange}
                />
                {uploading && !isModernHero ?
                    <CadUploadDropDown file={fileConvert} setDisableSelect={setDisableSelect} selectedFileFormate={selectedFileFormate} disableSelect={disableSelect}
                        setSelectedFileFormate={setSelectedFileFormate} CadFileConversion={CadFileConversion} to={toFormate}
                        from={fromFormate}
                        folderId={folderId} baseName={baseName} s3Url={s3Url} isSampleFile={isSampleFile}
                        uploadingMessage={uploadingMessage} setUploadingMessage={setUploadingMessage} handleFileConvert={checkingCadFileUploadLimitExceed}
                        sourceUnits={sourceUnits} setSourceUnits={setSourceUnits} />
                    : null}
                {isStep3dm ? (
                    <div className={pairStyles.signin}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></svg>
                        <p>Sign in with Google or an emailed code to upload your own file.{sampleFile ? ' The sample file works without signing in.' : ''}</p>
                        {sampleFile ? (
                            <button type="button" className={pairStyles.sample} onClick={() => handleSampleFileUpload(sampleFile)}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></svg>
                                Try a sample {(fromFormate || 'STEP').toUpperCase()} file
                            </button>
                        ) : null}
                    </div>
                ) : null}
                {isModernHero && uploading && fileConvert && !isStep3dm ? (
                    <div className={heroStyles.converterSelectedFile}>
                        <span className={heroStyles.converterSelectedFileIcon} aria-hidden>
                            <FileText size={18} strokeWidth={2} />
                        </span>
                        <div className={heroStyles.converterSelectedFileMeta}>
                            <strong title={fileConvert.name}>
                                {textLettersLimit(fileConvert.name, 42)}
                            </strong>
                            <span>
                                {[
                                    fileConvert.name?.slice(fileConvert.name.lastIndexOf(".")).toLowerCase(),
                                    formatSelectedFileSize(fileConvert.size),
                                    isSampleFile ? "Sample" : null,
                                ]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </span>
                        </div>
                        <button
                            type="button"
                            className={heroStyles.converterSelectedFileClear}
                            onClick={clearSelectedFile}
                            aria-label="Remove selected file"
                            disabled={Boolean(uploadingMessage) || disableSelect}
                        >
                            <X size={16} strokeWidth={2.4} />
                        </button>
                    </div>
                ) : null}
                {!uploading ? (() => {
                        const dropClass = isStep3dm
                            ? `${homeStyles.drop} ${pairStyles.dropHit} ${dropOver ? homeStyles.dropOver : ""}`
                            : isModernHero ? heroStyles.heroUploadPanelDark : styles["cad-dropzone"];
                        return (
                    <div
                        className={dropClass}
                        onDrop={(event) => { setDropOver(false); handleDrop(event); }}
                        onDragOver={(event) => { handleDragOver(event); if (isStep3dm) setDropOver(true); }}
                        onDragLeave={() => setDropOver(false)}
                        onClick={handleClick}
                    >
                        {isStep3dm ? children : isModernHero ? (
                            <div className={heroStyles.heroUploadPanelInner}>
                                <span className={heroStyles.heroUploadIconGlyph} aria-hidden>
                                    <Upload size={72} strokeWidth={1.9} />
                                </span>
                                {children}
                            </div>
                        ) : (
                            <>
                                {children}
                                <Image
                                    src={IMAGEURLS.uploadIcon}
                                    alt="upload"
                                    width={68}
                                    height={68}
                                    style={{ cursor: "pointer" }}
                                />
                            </>
                        )}
                    </div>
                        );
                    })() : null}
                {isStep3dm && uploading && fileConvert ? (
                    <div className={homeStyles.chosen}>
                        <span>
                            <span className={homeStyles.chosenName}>{textLettersLimit(fileConvert.name, 42)}</span>{" "}
                            <span className={homeStyles.chosenSize}>({formatSelectedFileSize(fileConvert.size)})</span>
                        </span>
                        <span className={`${homeStyles.tag} ${homeStyles.tagOk}`}>STEP file ready</span>
                        <button
                            type="button"
                            className={pairStyles.remove}
                            onClick={clearSelectedFile}
                            disabled={Boolean(uploadingMessage) || disableSelect}
                        >
                            Remove
                        </button>
                    </div>
                ) : null}
                {isModernHero ? (
                    <CadUploadDropDown
                        file={uploading ? fileConvert : null}
                        setDisableSelect={setDisableSelect}
                        selectedFileFormate={selectedFileFormate}
                        disableSelect={disableSelect}
                        setSelectedFileFormate={setSelectedFileFormate}
                        CadFileConversion={CadFileConversion}
                        to={toFormate}
                        from={fromFormate}
                        folderId={folderId}
                        baseName={baseName}
                        s3Url={s3Url}
                        isSampleFile={isSampleFile}
                        uploadingMessage={uploadingMessage}
                        setUploadingMessage={setUploadingMessage}
                        handleFileConvert={checkingCadFileUploadLimitExceed}
                        designVariant={designVariant}
                        sourceUnits={sourceUnits}
                        setSourceUnits={setSourceUnits}
                    />
                ) : null}

            </>}
            {!uploading && !isModernHero && heroFormatsLine ? (
                <p className={heroStyles.formatsBelow}>{heroFormatsLine}</p>
            ) : null}
            {!uploading && (() => {
                const filteredFiles = convertedFiles.filter(file => {
                    if (convert && fromFormate) {
                        return file.format === fromFormate.toLowerCase();
                    }
                    return true;
                });

                // Only show if:
                // 1. We're not in convert mode (show all), OR
                // 2. We're in convert mode and have matching files
                const shouldShow = !convert || (convert && filteredFiles.length > 0);

                if (designVariant === 'step3dmHero') return null;

                if (designVariant === 'stepToStlHero') {
                    const stepSample = filteredFiles[0];
                    return !uploading && stepSample ? (
                        <p className={heroStyles.stepSampleLine}>
                            No STEP file to hand?{' '}
                            <button type="button" onClick={() => handleSampleFileUpload(stepSample)}>
                                Try {stepSample.name}
                            </button>
                        </p>
                    ) : null;
                }

                const isConverterHero = designVariant === 'converterHero';
                return shouldShow && (
                    <div className={isConverterHero ? heroStyles.samplesDark : styles["cad-dropzone-samples"]}>
                        <span className={isConverterHero ? heroStyles.samplesDarkLabel : undefined}>
                            {getSamplePrompt(fromFormate, isConverterHero, conversionParams)}
                        </span>
                        <div className={isConverterHero ? heroStyles.samplesDarkGrid : styles["cad-dropzone-sample-btns"]}>
                            {filteredFiles.map((file) => (
                                <button
                                    type="button"
                                    key={file.id}
                                    className={isConverterHero ? heroStyles.sampleChip : undefined}
                                    onClick={() => handleSampleFileUpload(file)}
                                >
                                    {getSampleButtonLabel(file, conversionParams)}
                                </button>
                            ))}
                        </div>
                    </div>
                );
            })()}
        </>
        }
        </>
        


    )
}

export default CadFileConversionWrapper