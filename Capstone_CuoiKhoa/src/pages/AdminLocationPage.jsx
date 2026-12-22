import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Breadcrumb, Button, Image, Input, Modal, Table } from "antd";
import useViTriStore from "../zustand/useViTriStore";
import ViTriFormModal from "../components/ViTriFormModal";
import UploadHinhViTriModal from "../components/UploadHinhViTriModal";

const AdminLocationPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const keywords = searchParams.get("keywords") || "";

  const [searchValue, setSearchValue] = useState(keywords);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingViTri, setEditingViTri] = useState(null);
  const [uploadingViTri, setUploadingViTri] = useState(null);

  const {
    viTriList,
    totalRow,
    loading,
    actionLoading,
    getViTriList,
    createViTri,
    updateViTri,
    deleteViTri,
    uploadHinhViTri,
  } = useViTriStore();

  useEffect(() => {
    setSearchValue(keywords);
  }, [keywords]);

  useEffect(() => {
    let isMounted = true;
    const fetchViTri = async () => {
      if (isMounted) {
        await getViTriList(pageIndex, pageSize, keywords);
      }
    };
    fetchViTri();
    return () => {
      isMounted = false;
    };
  }, [pageIndex, pageSize, keywords, getViTriList]);

  const handleSearch = (value) => {
    const trimmed = value.trim();
    setPageIndex(1);
    setSearchParams(trimmed ? { keywords: trimmed } : {});
  };

  const handleOpenCreateModal = () => {
    setEditingViTri(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (record) => {
    setEditingViTri(record);
    setIsFormModalOpen(true);
  };

  const handleSubmitForm = async (payload) => {
    const success = editingViTri
      ? await updateViTri(editingViTri.id, payload)
      : await createViTri(payload);

    if (success) {
      setIsFormModalOpen(false);
      setEditingViTri(null);
    }
  };

  const handleConfirmDelete = (record) => {
    Modal.confirm({
      title: "Xác nhận xóa vị trí",
      content: `Bạn có chắc chắn muốn xóa vị trí "${record.tenViTri}" (Mã: ${record.id}) không?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        await deleteViTri(record.id);
      },
    });
  };

  const handleUploadImage = async (maViTri, formData) => {
    const success = await uploadHinhViTri(maViTri, formData);
    if (success) {
      setUploadingViTri(null);
    }
  };

  const columns = [
    {
      title: "Mã vị trí",
      dataIndex: "id",
      key: "id",
      width: 100,
    },
    {
      title: "Tên vị trí",
      dataIndex: "tenViTri",
      key: "tenViTri",
      render: (text) => <span className="font-medium text-slate-800">{text}</span>,
    },
    {
      title: "Hình ảnh",
      dataIndex: "hinhAnh",
      key: "hinhAnh",
      width: 190,
      render: (hinhAnh, record) => (
        <div className="flex items-center gap-3">
          {hinhAnh ? (
            <Image
              src={hinhAnh}
              alt={record.tenViTri}
              width={64}
              height={48}
              className="rounded object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-12 rounded bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
              Chưa có
            </div>
          )}
          <Button size="small" onClick={() => setUploadingViTri(record)}>
            Đổi ảnh
          </Button>
        </div>
      ),
    },
    {
      title: "Tỉnh thành",
      dataIndex: "tinhThanh",
      key: "tinhThanh",
    },
    {
      title: "Quốc gia",
      dataIndex: "quocGia",
      key: "quocGia",
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 280,
      render: (_, record) => (
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/admin/locations/${record.id}`}>
            <Button size="small">Xem thông tin chi tiết</Button>
          </Link>
          <Button size="small" type="primary" ghost onClick={() => handleOpenEditModal(record)}>
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => handleConfirmDelete(record)}
            aria-label={`Xóa vị trí ${record.tenViTri}`}
          >
            X
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <Breadcrumb
        className="mb-4"
        items={[
          { title: "Dashboard" },
          { title: "Quản lý thông tin vị trí" },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <Button type="primary" onClick={handleOpenCreateModal}>
          Thêm vị trí
        </Button>

        <div className="w-full sm:w-96">
          <Input.Search
            placeholder="Nhập vào tên vị trí"
            enterButton="Tìm"
            allowClear
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onSearch={handleSearch}
          />
        </div>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={viTriList}
        loading={loading}
        bordered
        scroll={{ x: 900 }}
        pagination={{
          current: pageIndex,
          pageSize,
          total: totalRow,
          showSizeChanger: true,
          showTotal: (total) => `Tổng ${total} vị trí`,
          onChange: (nextPage, nextPageSize) => {
            setPageIndex(nextPageSize !== pageSize ? 1 : nextPage);
            setPageSize(nextPageSize);
          },
        }}
      />

      <ViTriFormModal
        open={isFormModalOpen}
        onCancel={() => {
          setIsFormModalOpen(false);
          setEditingViTri(null);
        }}
        onSubmit={handleSubmitForm}
        editingViTri={editingViTri}
        loading={actionLoading}
      />

      <UploadHinhViTriModal
        open={Boolean(uploadingViTri)}
        viTri={uploadingViTri}
        onCancel={() => setUploadingViTri(null)}
        onUpload={handleUploadImage}
        loading={actionLoading}
      />
    </div>
  );
};

export default AdminLocationPage;