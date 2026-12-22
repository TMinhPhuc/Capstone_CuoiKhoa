import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Breadcrumb, Button, Image, Input, Modal, Select, Table } from "antd";
import usePhongStore from "../zustand/usePhongStore";
import useViTriStore from "../zustand/useViTriStore";
import PhongFormModal from "../components/PhongFormModal";
import UploadHinhPhongModal from "../components/UploadHinhPhongModal";

export default function AdminRoomPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keywords = searchParams.get("keywords") || "";
  const maViTriParam = searchParams.get("maViTri");
  const maViTri = maViTriParam ? Number(maViTriParam) : null;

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
    getPhongByViTri,
    createPhong,
    updatePhong,
    deletePhong,
    uploadHinhPhong,
  } = usePhongStore();

  const { allViTri, getAllViTri } = useViTriStore();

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
      if (!isMounted) return;
      if (maViTri) {
        await getPhongByViTri(maViTri);
      } else {
        await getPhongList(pageIndex, pageSize, keywords);
      }
    };
    fetchPhong();
    return () => {
      isMounted = false;
    };
  }, [pageIndex, pageSize, keywords, maViTri, getPhongList, getPhongByViTri]);

  const getTenViTri = (idViTri) => {
    const found = allViTri.find((item) => item.id === idViTri);
    if (!found) return `Mã vị trí: ${idViTri ?? "-"}`;
    return found.tinhThanh ? `${found.tenViTri}, ${found.tinhThanh}` : found.tenViTri;
  };

  const handleSearch = (value) => {
    const trimmed = value.trim();
    setPageIndex(1);
    setSearchParams(trimmed ? { keywords: trimmed } : {});
  };

  const handleFilterViTri = (value) => {
    setPageIndex(1);
    setSearchValue("");
    setSearchParams(value ? { maViTri: String(value) } : {});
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
      content: `Bạn có chắc chắn muốn xóa phòng "${record.tenPhong}" (Mã: #${record.id}) không?`,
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
      width: 95,
      render: (id) => <span className="font-medium text-slate-700">#{id}</span>,
    },
    {
      title: "TenPhong",
      dataIndex: "tenPhong",
      key: "tenPhong",
      render: (text, record) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-800">{text}</span>
          <span className="text-xs text-slate-500">
            {record.phongNgu} PN • {record.giuong} giường • {record.phongTam} PT
          </span>
        </div>
      ),
    },
    {
      title: "HinhAnh",
      dataIndex: "hinhAnh",
      key: "hinhAnh",
      width: 190,
      render: (hinhAnh, record) => (
        <div className="flex items-center gap-3">
          {hinhAnh ? (
            <Image
              src={hinhAnh}
              alt={record.tenPhong}
              width={64}
              height={48}
              className="rounded-lg object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-12 rounded-lg bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400">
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
      render: (idViTri) => <span className="text-slate-700">{getTenViTri(idViTri)}</span>,
    },
    {
      title: "guestMax",
      dataIndex: "khach",
      key: "khach",
      width: 100,
      align: "center",
    },
    {
      title: "Giá / đêm",
      dataIndex: "giaTien",
      key: "giaTien",
      width: 110,
      render: (gia) => <span className="font-semibold text-slate-800">${gia}</span>,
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

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <Button type="primary" onClick={handleOpenCreateModal}>
            Thêm phòng
          </Button>
          <span className="text-xs text-slate-500">Tổng cộng {totalRow} phòng</span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Lọc theo vị trí"
            value={maViTri}
            onChange={handleFilterViTri}
            className="w-full sm:w-64"
            options={allViTri.map((vt) => ({
              value: vt.id,
              label: `${vt.tenViTri}${vt.tinhThanh ? ` - ${vt.tinhThanh}` : ""}`,
            }))}
          />

          <div className="w-full sm:w-80">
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
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={phongList}
        loading={loading}
        bordered
        scroll={{ x: 1000 }}
        pagination={
          maViTri
            ? {
                pageSize,
                showSizeChanger: true,
                showTotal: (total) => `Tổng ${total} phòng tại vị trí đã chọn`,
                onChange: (_, nextPageSize) => setPageSize(nextPageSize),
              }
            : {
                current: pageIndex,
                pageSize,
                total: totalRow,
                showSizeChanger: true,
                showTotal: (total) => `Tổng ${total} phòng`,
                onChange: (nextPage, nextPageSize) => {
                  setPageIndex(nextPageSize !== pageSize ? 1 : nextPage);
                  setPageSize(nextPageSize);
                },
              }
        }
      />

      <PhongFormModal
        open={isFormModalOpen}
        onCancel={() => {
          setIsFormModalOpen(false);
          setEditingPhong(null);
        }}
        onSubmit={handleSubmitForm}
        editingPhong={editingPhong}
        viTriList={allViTri}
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
}