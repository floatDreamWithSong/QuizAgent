import { useState, useCallback } from 'react';
import { calculateFileHashPre, uploadFilePre } from './fileProcessing';
import { supabase } from '@/app/lib/supabase';
import {mergeChatSessionData} from "@/app/v1/store";

export const useReferenceFile = () => {
    const [isUploading, setIsUploading] = useState(false);
    const [referencePaper, setReferencePaper] = useState<string | undefined>(undefined);

    const addReferenceFile = useCallback(async (
        sessionId: string,
        file: File,
        processor: string='markitdown',
        vector: boolean = false) => {
        setIsUploading(true);
        try {
            const hash = await calculateFileHashPre(file);
            const {data:{fileContent:refFile}} = await uploadFilePre(file, hash, processor, vector, true);

            console.log("refFile", refFile);
            if (refFile) {
                setReferencePaper(refFile);
                await mergeChatSessionData(sessionId, {
                    referencePaper: refFile,
                });
            }
        } catch (error) {
            console.error('Reference file upload error:', error);
        } finally {
            setIsUploading(false);
        }
    }, []);

    return {
        isUploading,
        referencePaper,
        addReferenceFile
    };
}