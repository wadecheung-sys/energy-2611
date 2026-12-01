<template>
  <div class="up-page">
    <el-tabs v-model="tab" type="card" @tab-click="load">
      <el-tab-pane label="组织机构" name="org"></el-tab-pane>
      <el-tab-pane label="角色管理" name="role"></el-tab-pane>
      <el-tab-pane label="用户权限" name="user"></el-tab-pane>
    </el-tabs>

    <div v-if="tab === 'org'" class="up-row stretch">
      <div class="up-col" style="width:32%">
        <up-panel title="集团 / 分公司 / 部门 / 班组">
          <template slot="extra"><el-button type="text" size="small" @click="addOrg">新增</el-button></template>
          <el-tree :data="orgTree" :props="{ label: 'name', children: 'children' }" node-key="id" :default-expanded-keys="[1, 10]" :expand-on-click-node="false" @node-click="pickOrg" style="background:transparent;color:#dfe9f5"></el-tree>
        </up-panel>
      </div>
      <div class="up-col" style="width:68%">
        <up-panel title="机构信息">
          <ul class="up-list" v-if="org" style="display:grid;grid-template-columns:1fr 1fr;column-gap:24px">
            <li><span class="k">机构名称</span><span class="v">{{ org.name }}</span></li>
            <li><span class="k">机构编码</span><span class="v">{{ org.code }}</span></li>
            <li><span class="k">上级机构</span><span class="v">{{ parentName }}</span></li>
            <li><span class="k">负责人</span><span class="v">{{ org.leader }}</span></li>
            <li><span class="k">用户数</span><span class="v">{{ org.users }}</span></li>
            <li><span class="k">数据范围</span><span class="v">{{ org.parent ? '本单位' : '集团及所属单位' }}</span></li>
          </ul>
          <div class="up-desc" v-else>选择左侧机构查看信息。</div>
          <div class="up-desc up-mt12">组织机构按集团 → 分公司 → 部门 → 班组四级维护；角色与数据范围在此配置，实际访问控制由服务端授权生效。</div>
        </up-panel>
      </div>
    </div>

    <div v-if="tab === 'role'">
      <up-panel title="角色管理">
        <template slot="extra"><el-button type="text" size="small" @click="addRole">新增角色</el-button></template>
        <el-table :data="roles" class="up-el-table" size="small" style="width:100%">
          <el-table-column prop="code" label="角色编码" width="150"></el-table-column>
          <el-table-column prop="name" label="角色名称" min-width="140"></el-table-column>
          <el-table-column prop="desc" label="说明" min-width="200"></el-table-column>
          <el-table-column prop="scope" label="数据范围" width="110"></el-table-column>
          <el-table-column prop="menus" label="功能权限" min-width="320" show-overflow-tooltip></el-table-column>
          <el-table-column prop="users" label="用户数" width="80"></el-table-column>
          <el-table-column label="操作" width="200">
            <template slot-scope="s">
              <el-button type="text" size="small" @click="perm(s.row)">功能权限</el-button>
              <el-button type="text" size="small" @click="copy(s.row)">复制</el-button>
              <el-button type="text" size="small" style="color:#ff6b6b" @click="del(s.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </up-panel>
    </div>

    <div v-if="tab === 'user'">
      <up-panel title="用户权限管理">
        <template slot="extra">
          <el-input v-model="q" size="small" placeholder="用户名 / 姓名 / 机构" clearable style="width:220px;margin-right:10px"></el-input>
          <el-button type="text" size="small" @click="addUser">新增用户</el-button>
        </template>
        <el-table :data="filteredUsers" class="up-el-table" size="small" style="width:100%">
          <el-table-column prop="uname" label="用户名" width="120"></el-table-column>
          <el-table-column prop="name" label="姓名" min-width="110"></el-table-column>
          <el-table-column prop="org" label="所属机构" min-width="140"></el-table-column>
          <el-table-column label="角色" min-width="220"><template slot-scope="s"><span v-for="r in s.row.roles" :key="r" class="up-role-chip">{{ r }}</span></template></el-table-column>
          <el-table-column prop="phone" label="手机号" width="130"></el-table-column>
          <el-table-column label="状态" width="80"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
          <el-table-column prop="last" label="最近登录" width="160"></el-table-column>
          <el-table-column label="操作" width="220">
            <template slot-scope="s">
              <el-button type="text" size="small" @click="assign(s.row)">分配角色</el-button>
              <el-button type="text" size="small" @click="toggle(s.row)">{{ s.row.status === '启用' ? '停用' : '启用' }}</el-button>
              <el-button type="text" size="small" @click="$message.success('已发送重置密码链接')">重置密码</el-button>
            </template>
          </el-table-column>
        </el-table>
      </up-panel>
    </div>

    <el-dialog :title="dlg.title" :visible.sync="dlg.show" width="520px" custom-class="up-dialog">
      <el-form label-width="80px" v-if="dlg.show">
        <template v-if="dlg.kind === 'org'">
          <el-form-item label="机构名称"><el-input v-model="dlg.form.name"></el-input></el-form-item>
          <el-form-item label="机构编码"><el-input v-model="dlg.form.code"></el-input></el-form-item>
          <el-form-item label="负责人"><el-input v-model="dlg.form.leader"></el-input></el-form-item>
          <el-form-item label="上级机构"><el-input :value="parentName" disabled></el-input></el-form-item>
        </template>
        <template v-if="dlg.kind === 'role'">
          <el-form-item label="角色名称"><el-input v-model="dlg.form.name"></el-input></el-form-item>
          <el-form-item label="说明"><el-input v-model="dlg.form.desc"></el-input></el-form-item>
          <el-form-item label="数据范围"><el-select v-model="dlg.form.scope" style="width:100%"><el-option label="集团" value="集团"></el-option><el-option label="分公司" value="分公司"></el-option><el-option label="班组" value="班组"></el-option></el-select></el-form-item>
          <el-form-item label="功能权限">
            <el-checkbox-group v-model="dlg.form.menuList">
              <el-checkbox v-for="m in menuNames" :key="m" :label="m" style="margin-left:0;margin-right:12px">{{ m }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </template>
        <template v-if="dlg.kind === 'user'">
          <el-form-item label="用户名"><el-input v-model="dlg.form.uname"></el-input></el-form-item>
          <el-form-item label="姓名"><el-input v-model="dlg.form.name"></el-input></el-form-item>
          <el-form-item label="机构"><el-select v-model="dlg.form.org" style="width:100%"><el-option v-for="o in orgs" :key="o.id" :label="o.name" :value="o.name"></el-option></el-select></el-form-item>
          <el-form-item label="角色"><el-select v-model="dlg.form.roles" multiple style="width:100%"><el-option v-for="r in roles" :key="r.id" :label="r.name" :value="r.name"></el-option></el-select></el-form-item>
        </template>
      </el-form>
      <div slot="footer"><el-button size="small" @click="dlg.show=false">取消</el-button><el-button size="small" type="primary" @click="save">保存</el-button></div>
    </el-dialog>
  </div>
</template>
<script>
import UpMix from '../mixin'

export default {
  name: 'PermissionManage',
  mixins: [UpMix],
  data () {
    return { tab: 'org', orgs: [], roles: [], allUsers: [], org: null, q: '', dlg: { show: false, title: '', kind: '', form: {} } }
  },
  computed: {
    menuNames () { return ['首页', '用能考核', '能耗分析', '节能分析', '能耗报表', '双碳管理', '计量表计', '数据对接', '绿电能源', '能源采集', '数据补录', '系统管理'] },
    orgTree () {
      const build = (pid) => this.orgs.filter((o) => o.parent === pid).map((o) => ({ id: o.id, name: o.name, children: build(o.id) }))
      return build(null)
    },
    parentName () { if (!this.org) return '—（顶级）'; const p = this.orgs.find((o) => o.id === this.org.parent); return p ? p.name : '—（顶级）' },
    filteredUsers () { const s = this.q.toLowerCase(); return this.allUsers.filter((u) => !s || (u.uname + u.name + u.org).toLowerCase().indexOf(s) > -1) }
  },
  mounted () { this.load() },
  methods: {
    load () {
      this.$post('php', 'upgrade/org_tree', {}).then((res) => {
        if (res.status === 200) {
          this.orgs = res.data.list
          if (!this.org) this.org = this.orgs.find((o) => o.parent === null) || this.orgs[0] || null
        }
      })
      this.$post('php', 'upgrade/roles', {}).then((res) => { if (res.status === 200) this.roles = res.data.list })
      this.$post('php', 'upgrade/users', {}).then((res) => { if (res.status === 200) this.allUsers = res.data.list })
    },
    pickOrg (node) { this.org = this.orgs.find((o) => o.id === node.id) },
    orgDepth (org) {
      let depth = 0; let cur = org; let guard = 0
      while (cur && cur.parent !== null && cur.parent !== undefined && guard++ < 10) { depth++; cur = this.orgs.find((o) => o.id === cur.parent) }
      return depth
    },
    addOrg () {
      if (!this.org) { this.$message.warning('请先选择上级机构'); return }
      if (this.orgDepth(this.org) >= 3) { this.$message.warning('组织机构仅支持集团、分公司、部门、班组四级'); return }
      this.dlg = { show: true, title: '新增机构', kind: 'org', form: { name: '', code: '', leader: '', users: 0, parent: this.org.id } }
    },
    addRole () { this.dlg = { show: true, title: '新增角色', kind: 'role', form: { code: 'ROLE_' + Math.floor(100 + Math.random() * 900), name: '', desc: '', scope: '集团', users: 0, menuList: [] } } },
    addUser () { this.dlg = { show: true, title: '新增用户', kind: 'user', form: { uname: '', name: '', org: '', roles: [], status: '启用', last: '—', phone: '—' } } },
    save () {
      const f = this.dlg.form
      if (this.dlg.kind === 'org') { if (!f.name) { this.$message.warning('请填写机构名称'); return } this.orgs.push(Object.assign({ id: Date.now() }, f)); this.persist('orgs') }
      if (this.dlg.kind === 'role') { if (!f.name) { this.$message.warning('请填写角色名称'); return } this.roles.push(Object.assign({ id: Date.now(), menus: f.menuList.join('、') || '待配置' }, f)); this.persist('roles') }
      if (this.dlg.kind === 'user') { if (!f.uname) { this.$message.warning('请填写用户名'); return } this.allUsers.push(Object.assign({ id: Date.now() }, f)); this.persist('users') }
      this.dlg.show = false
      this.$message.success('已保存')
    },
    persist (kind) {
      const list = kind === 'orgs' ? this.orgs : kind === 'roles' ? this.roles : this.allUsers
      this.$post('php', 'upgrade/permission_save', { kind, list }).then((res) => {
        if (res.data && res.data.status === 400) this.$message.error(res.data.msg)
      })
    },
    perm (row) { this.$message.info('「' + row.name + '」功能权限：' + row.menus) },
    copy (row) { this.roles.push(Object.assign({}, row, { id: Date.now(), name: row.name + '（副本）', code: row.code + '_COPY', users: 0 })); this.persist('roles'); this.$message.success('已复制角色') },
    del (row) {
      if (this.allUsers.some((u) => (u.roles || []).indexOf(row.name) > -1)) { this.$message.warning('该角色已分配用户，请先调整用户角色'); return }
      this.$confirm('确定删除角色「' + row.name + '」？', '提示', { type: 'warning' }).then(() => { this.roles.splice(this.roles.indexOf(row), 1); this.persist('roles'); this.$message.success('已删除角色') }).catch(() => {})
    },
    assign (row) {
      const names = this.roles.map((x) => x.name).join(' / ')
      this.$prompt('可分配角色：' + names, '分配角色', { inputValue: row.roles.join(','), inputPlaceholder: '多个角色用逗号分隔' }).then(({ value }) => { row.roles = value.split(/[,，]/).map((s) => s.trim()).filter((s) => s); this.persist('users'); this.$message.success('已更新') }).catch(() => {})
    },
    toggle (row) { row.status = row.status === '启用' ? '停用' : '启用'; this.persist('users'); this.$message.success('已' + row.status) }
  }
}
</script>
<style scoped>
.up-role-chip { display: inline-block; margin: 1px 6px 1px 0; padding: 1px 8px; border-radius: 10px; font-size: 12px; color: #3aa0ff; border: 1px solid rgba(58,160,255,0.45); background: rgba(58,160,255,0.12); }
</style>
