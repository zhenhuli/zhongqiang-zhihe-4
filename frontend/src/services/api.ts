import axios from 'axios';
import { FileNode, DirectoryContent, StorageInfo } from '../types';

const API_BASE_URL = '/api';

export const api = {
  getDirectory: async (id: string): Promise<DirectoryContent> => {
    const response = await axios.get(`${API_BASE_URL}/directories/${id}`);
    return response.data;
  },

  createFolder: async (name: string, parentId?: string): Promise<FileNode> => {
    const response = await axios.post(`${API_BASE_URL}/directories`, {
      name,
      parentId
    });
    return response.data;
  },

  uploadFile: async (file: File, parentId?: string): Promise<any> => {
    const formData = new FormData();
    formData.append('file', file);
    if (parentId) {
      formData.append('parentId', parentId);
    }

    const response = await axios.post(`${API_BASE_URL}/files/upload`, formData);
    return response.data;
  },

  downloadFile: async (id: string): Promise<void> => {
    const response = await axios.get(`${API_BASE_URL}/files/${id}/download`, {
      responseType: 'blob'
    });
    
    const contentDisposition = response.headers['content-disposition'];
    const fileName = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : 'download';

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  renameNode: async (id: string, name: string, type: 'file' | 'folder'): Promise<FileNode> => {
    const endpoint = type === 'folder' 
      ? `${API_BASE_URL}/directories/${id}/rename`
      : `${API_BASE_URL}/files/${id}/rename`;
    
    const response = await axios.put(endpoint, { name });
    return response.data;
  },

  deleteNode: async (id: string, type: 'file' | 'folder'): Promise<void> => {
    const endpoint = type === 'folder' 
      ? `${API_BASE_URL}/directories/${id}`
      : `${API_BASE_URL}/files/${id}`;
    
    await axios.delete(endpoint);
  },

  moveNode: async (id: string, newParentId?: string): Promise<FileNode> => {
    const response = await axios.post(`${API_BASE_URL}/move`, {
      id,
      newParentId
    });
    return response.data;
  },

  searchFiles: async (keyword: string): Promise<FileNode[]> => {
    const response = await axios.get(`${API_BASE_URL}/search`, {
      params: { keyword }
    });
    return response.data;
  },

  getStorageInfo: async (): Promise<StorageInfo> => {
    const response = await axios.get(`${API_BASE_URL}/storage`);
    return response.data;
  },

  getNodePath: async (id: string): Promise<FileNode[]> => {
    const response = await axios.get(`${API_BASE_URL}/path/${id}`);
    return response.data;
  }
};
