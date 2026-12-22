import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Breadcrumb, Button, Image, Input, Modal, Table } from "antd";
import usePhongStore from "../zustand/usePhongStore";
import useViTriStore from "../zustand/useViTriStore";
import PhongFormModal from "../components/PhongFormModal";
import UploadHinhPhongModal from "../components/UploadHinhPhongModal";

const QuanLyPhongPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const keywords = searchParams.get("keywords") || "";

  const [searchValue, setSearchValue] = useState(keywords);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingPhong, setEditingPhong] = useState(null);
  const [uploadingPhong, setUploadingPhong] = useState(null);

  const {
    phongList,
    totalRow,
    loading,
    actionLoading,
    getPhongList,
    createPhong,
    updatePhong,
    deletePhong,
    uploadHinhPhong,
  } = usePhongStore();

  const { viTriList, getAllViTri } = useViTriStore();

  useEffect(() => {
    setSearchValue(keywords);
  }, [keywords]);

  useEffect(() => {
    let isMounted = true;
    const fetchViTri = async () => {
      if (isMounted) {
        await getAllViTri();
      }
    };
    fetchViTri();
    return () => {
      isMounted = false;
    };
  }, [getAllViTri]);

  useEffect(() => {
    let isMounted = true;
    const fetchPhong = async () => {
      if (isMounted) {
        await getPhongList(pageIndex, pageSize, keywords);
      }
    };
    fetchPhong();
    return () => {
      isMounted = false;
    };
  }, [pageIndex, pageSize, keywords, getPhongList]);

  const getTenViTri = (maViTri) => {
    const found = viTriList.find((item) => item.id === maViTri);
    if (!found) return `Mã vị trí: ${maViTri ?? "-"}`;
    return found.tinhThanh ? `${found.tenViTri}, ${found.tinhThanh}` : found.tenViTri;
  };

  const handleSearch = (value) => {
    const trimmed = value.trim();
    setPageIndex(1);
    setSearchParams(trimmed ? { keywords: trimmed } : {});
  };

  const handleOpenCreateModal = () => {
    setEditingPhong(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (record) => {
    setEditingPhong(record);
    setIsFormModalOpen(true);
  };

  const handleSubmitForm = async (payload) => {
    const success = editingPhong
      ? await updatePhong(editingPhong.id, payload)
      : await createPhong(payload);

    if (success) {
      setIsFormModalOpen(false);
      setEditingPhong(null);
    }
  };

  const handleConfirmDelete = (record) => {
    Modal.confirm({
      title: "Xác nhận xóa phòng",
      content: `Bạn có chắc chắn muốn xóa phòng "${record.tenPhong}" (Mã: ${record.id}) không?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        await deletePhong(record.id);
      },
    });
  };

  const handleUploadImage = async (maPhong, formData) => {
    const success = await uploadHinhPhong(maPhong, formData);
    if (success) {
      setUploadingPhong(null);
    }
  };

  const columns = [
    {
      title: "MaPhong",
      dataIndex: "id",
      key: "id",
      width: 100,
    },
    {
      title: "TenPhong",
      dataIndex: "tenPhong",
      key: "tenPhong",
      render: (text) => <span className="font-medium text-slate-800">{text}</span>,
    },
    {
      title: "HinhAnh",
      dataIndex: "hinhAnh",
      key: "hinhAnh",
      width: 180,
      render: (hinhAnh, record) => (
        <div className="flex items-center gap-3">
          {hinhAnh ? (
            <Image
              src={hinhAnh}
              alt={record.tenPhong}
              width={64}
              height={48}
              className="rounded object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-12 rounded bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
              Chưa có
            </div>
          )}
          <Button size="small" onClick={() => setUploadingPhong(record)}>
            Đổi ảnh
          </Button>
        </div>
      ),
    },
    {
      title: "Location",
      dataIndex: "maViTri",
      key: "maViTri",
      render: (maViTri) => <span>{getTenViTri(maViTri)}</span>,
    },
    {
      title: "guestMax",
      dataIndex: "khach",
      key: "khach",
      width: 110,
      align: "center",
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 280,
      render: (_, record) => (
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/admin/rooms/${record.id}`}>
            <Button size="small">Xem thông tin chi tiết</Button>
          </Link>
          <Button size="small" type="primary" ghost onClick={() => handleOpenEditModal(record)}>
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => handleConfirmDelete(record)}
            aria-label={`Xóa phòng ${record.tenPhong}`}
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
          { title: "Quản lý thông tin phòng" },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <Button type="primary" onClick={handleOpenCreateModal}>
          Thêm phòng
        </Button>

        <div className="w-full sm:w-96">
          <Input.Search
            placeholder="Nhập vào tên phòng"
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
        dataSource={phongList}
        loading={loading}
        bordered
        scroll={{ x: 900 }}
        pagination={{
          current: pageIndex,
          pageSize,
          total: totalRow,
          showSizeChanger: true,
          showTotal: (total) => `Tổng ${total} phòng`,
          onChange: (nextPage, nextPageSize) => {
            setPageIndex(nextPageSize !== pageSize ? 1 : nextPage);
            setPageSize(nextPageSize);
          },
        }}
      />

      <PhongFormModal
        open={isFormModalOpen}
        onCancel={() => {
          setIsFormModalOpen(false);
          setEditingPhong(null);
        }}
        onSubmit={handleSubmitForm}
        editingPhong={editingPhong}
        viTriList={viTriList}
        loading={actionLoading}
      />

      <UploadHinhPhongModal
        open={Boolean(uploadingPhong)}
        phong={uploadingPhong}
        onCancel={() => setUploadingPhong(null)}
        onUpload={handleUploadImage}
        loading={actionLoading}
      />
    </div>
  );
};

export default QuanLyPhongPage;