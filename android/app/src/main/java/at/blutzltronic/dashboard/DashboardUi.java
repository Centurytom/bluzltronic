package at.blutzltronic.dashboard;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.res.ColorStateList;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.graphics.drawable.Drawable;
import android.text.InputType;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;

/** Android views for setup, recovery and the Back menu. Home Assistant renders its own login form. */
final class DashboardUi {
    private static final int ALL=-1, WRAP=-2;
    private static final int PEACH=0xffffb69e, LIGHT=0xfffff1e2, MUTED=0xffd9cce0;
    private final MainActivity a;
    private final Typeface type;

    DashboardUi(MainActivity activity) {
        a = activity;
        type = a.getResources().getFont(R.font.outfit);
    }

    int dp(int size) { return Math.round(size * a.getResources().getDisplayMetrics().density); }

    private GradientDrawable fill(int start, int end, int radius, int stroke) {
        GradientDrawable bg = new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{start,end});
        bg.setCornerRadius(dp(radius));
        if (stroke != 0) bg.setStroke(dp(1),stroke);
        return bg;
    }
    private LinearLayout box(boolean row) {
        LinearLayout l=new LinearLayout(a);
        l.setOrientation(row?LinearLayout.HORIZONTAL:LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        return l;
    }
    private void pad(View v,int horizontal,int vertical) {
        v.setPadding(dp(horizontal),dp(vertical),dp(horizontal),dp(vertical));
    }
    private void add(LinearLayout parent, View v, int width, int height, int margin) {
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(width,height);
        lp.topMargin=dp(margin);
        parent.addView(v,lp);
    }
    private void add(LinearLayout parent, View v, int margin) { add(parent,v,ALL,WRAP,margin); }
    private void flex(LinearLayout parent, View view) {
        parent.addView(view,new LinearLayout.LayoutParams(0,WRAP,1));
    }
    private TextView text(String value, int size, int color, boolean centered) {
        TextView v=new TextView(a);
        v.setText(value);
        v.setTextSize(size);
        v.setTypeface(type);
        v.setTextColor(color);
        v.setGravity(Gravity.CENTER_VERTICAL | (centered?Gravity.CENTER_HORIZONTAL:Gravity.START));
        v.setIncludeFontPadding(false);
        v.setLineSpacing(0,1.08f);
        return v;
    }
    private ImageView logo() {
        ImageView im=new ImageView(a);
        im.setImageResource(R.drawable.brand_b);
        im.setScaleType(ImageView.ScaleType.FIT_CENTER);
        im.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        return im;
    }
    private TextView button(String title,boolean primary,Runnable action) {
        TextView v=text(title,17,primary?0xff371d2b:LIGHT,true);
        v.setMinHeight(dp(55));
        pad(v,12,12);
        Drawable bg=primary?fill(0xffffcaac,0xffffad9d,18,0):fill(0x13ffffff,0x0affffff,18,0x1fffffff);
        v.setBackground(new RippleDrawable(ColorStateList.valueOf(0x28000000),bg,null));
        v.setFocusable(true);
        v.setOnClickListener(t->action.run());
        v.setAccessibilityDelegate(new View.AccessibilityDelegate() {
            @Override public void onInitializeAccessibilityNodeInfo(View host,android.view.accessibility.AccessibilityNodeInfo info) {
                super.onInitializeAccessibilityNodeInfo(host,info);
                info.setClassName("android.widget.Button");
            }
        });
        return v;
    }
    private ScrollView page(LinearLayout body) {
        ScrollView scroll=new ScrollView(a);
        scroll.setFillViewport(true);
        scroll.setVerticalScrollBarEnabled(false);
        scroll.setBackground(fill(0xff492b43,0xff150d23,0,0));
        LinearLayout center=box(false);
        pad(center,18,22);
        center.setFocusableInTouchMode(true);
        FrameLayout column=new FrameLayout(a) {
            @Override protected void onMeasure(int widthSpec,int heightSpec) {
                int width=Math.min(dp(438),View.MeasureSpec.getSize(widthSpec));
                super.onMeasure(View.MeasureSpec.makeMeasureSpec(width,View.MeasureSpec.EXACTLY),heightSpec);
            }
        };
        column.addView(body,new FrameLayout.LayoutParams(ALL,WRAP));
        center.addView(column,new LinearLayout.LayoutParams(ALL,WRAP));
        scroll.addView(center,new ScrollView.LayoutParams(ALL,WRAP));
        return scroll;
    }

    private Switch toggle(String label, boolean checked) {
        Switch control=new Switch(a);
        control.setText(label);
        control.setTypeface(type);
        control.setTextSize(16);
        control.setTextColor(LIGHT);
        control.setSwitchPadding(dp(9));
        control.setChecked(checked);
        control.setMinHeight(dp(48));
        int[][] states={{android.R.attr.state_checked},{}};
        control.setTrackTintList(new ColorStateList(states,new int[]{PEACH,0xff74667c}));
        control.setThumbTintList(new ColorStateList(states,new int[]{0xff522d41,LIGHT}));
        return control;
    }

    private Switch displayToggle() {
        Switch control=toggle("Always on Display",a.alwaysOn());
        control.setOnCheckedChangeListener((button,checked)->a.setAlwaysOn(checked));
        return control;
    }

    View settings(String saved,boolean direct) {
        LinearLayout body=box(false);
        int size=Math.min(dp(120),Math.max(dp(72),a.getResources().getDisplayMetrics().heightPixels/7));
        add(body,logo(),size,size,0);
        TextView name=text(a.getString(R.string.app_name),34,LIGHT,true);
        name.setSingleLine();
        name.setAutoSizeTextTypeUniformWithConfiguration(16,34,1,android.util.TypedValue.COMPLEX_UNIT_SP);
        add(body,name,ALL,dp(45),7);
        TextView tag=text("your smarter home",15,0xffe6cec5,true);
        tag.setLetterSpacing(0.10f);
        add(body,tag,3);

        LinearLayout card=box(false);
        card.setBackground(fill(0xff493950,0xff30243f,29,0x30ffffff));
        pad(card,21,18);
        add(body,card,16);
        add(card,text("Dashboard verbinden",22,LIGHT,false),0);
        add(card,text("Gib die vollständige Adresse deines Dashboards ein.",14,MUTED,false),8);
        EditText url=new EditText(a);
        url.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_URI|InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        url.setHorizontallyScrolling(false);
        url.setMinLines(2);
        url.setMaxLines(5);
        url.setGravity(Gravity.START | Gravity.CENTER_VERTICAL);
        url.setSelectAllOnFocus(true);
        url.setFocusableInTouchMode(true);
        url.setTextDirection(View.TEXT_DIRECTION_LTR);
        url.setImeOptions(EditorInfo.IME_ACTION_GO);
        url.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        url.setText(saved);
        url.setSelection(saved.length());
        url.setHint("https://haus.example:8123/lovelace/0");
        url.setContentDescription("Dashboard-Adresse");
        url.setTextSize(15);
        url.setTypeface(type);
        url.setTextColor(LIGHT);
        url.setHintTextColor(0xffc7b5cf);
        url.setBackground(fill(0xff25192f,0xff20152e,16,0x40ffdbff));
        pad(url,13,12);
        url.setMinHeight(dp(56));
        url.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_link,0,0,0);
        url.setCompoundDrawablePadding(dp(9));
        add(card,url,12);
        Switch automatic=toggle("Beim Start direkt öffnen",direct);
        java.util.function.Consumer<Boolean> connect=signIn->{
            String value=DashboardUrl.cleanEntry(url.getText().toString());
            DashboardUrl parsed=DashboardUrl.parse(value);
            if (parsed==null) {
                url.requestFocus();
                url.setError(DashboardUrl.entryError(value));
                return;
            }
            a.save(parsed,automatic.isChecked(),signIn);
        };
        TextView login=button("Bei Home Assistant anmelden",false,()->connect.accept(true));
        login.setTextSize(16);
        login.setMinHeight(dp(48));
        login.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_lock,0,R.drawable.ic_next,0);
        login.setCompoundDrawablePadding(dp(6));
        add(card,login,9);
        LinearLayout tools=box(true);
        TextView paste=button("URL einfügen",false,()->{
            ClipboardManager clipboard=a.getSystemService(ClipboardManager.class);
            ClipData clip=clipboard==null?null:clipboard.getPrimaryClip();
            if (clip==null || clip.getItemCount()==0) {
                url.setError("Die Zwischenablage ist leer.");
                return;
            }
            ClipData.Item item=clip.getItemAt(0);
            CharSequence copied=item.getText();
            if (item.getUri()!=null && ("https".equalsIgnoreCase(item.getUri().getScheme())
                    || "http".equalsIgnoreCase(item.getUri().getScheme()))) copied=item.getUri().toString();
            String value=DashboardUrl.cleanEntry(copied==null?"":copied.toString());
            if (value.isEmpty()) {
                url.setError("Kopiere zuerst die vollständige Dashboard-Adresse.");
                return;
            }
            url.setText(value);
            url.setSelection(value.length());
            url.setError(null);
        });
        TextView clear=button("Löschen",false,()->{
            url.setText("");
            url.setError(null);
            url.requestFocus();
        });
        for (TextView tool : new TextView[]{paste,clear}) {
            tool.setTextSize(15);
            tool.setMinHeight(dp(48));
            pad(tool,5,7);
            tool.setTextColor(PEACH);
        }
        flex(tools,paste);
        add(tools,new View(a),dp(10),dp(1),0);
        flex(tools,clear);
        add(card,tools,9);

        add(card,automatic,4);
        add(card,displayToggle(),0);
        Runnable open=()->connect.accept(false);
        url.setOnEditorActionListener((v,id,e)->{
            if (id!=EditorInfo.IME_ACTION_GO) return false;
            open.run();
            return true;
        });
        add(card,button("Dashboard öffnen   →",true,open),7);
        TextView hint=text("Adresse nur auf diesem Gerät",13,MUTED,true);
        hint.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_lock,0,0,0);
        hint.setCompoundDrawablePadding(dp(7));
        add(body,hint,WRAP,WRAP,17);
        add(body,text("Powered by Erna Nikolig Enterprises",12,0xffbfafc8,true),9);
        return page(body);
    }

    View loading() {
        FrameLayout surface=new FrameLayout(a);
        surface.setBackgroundColor(a.getColor(R.color.plum));
        surface.setContentDescription("Dashboard wird geladen");
        surface.setClickable(true);
        surface.addView(logo(),new FrameLayout.LayoutParams(dp(145),dp(145),Gravity.CENTER));
        return surface;
    }

    // Only the configured URL is shown here. Never display an OAuth callback URL.
    View loginHeader(String saved,Runnable edit) {
        LinearLayout row=box(true);
        row.setBackgroundColor(a.getColor(R.color.plum));
        pad(row,14,7);
        LinearLayout left=box(false);
        add(left,text("Home Assistant · Anmeldung",15,PEACH,false),0);
        TextView address=text(saved,14,LIGHT,false);
        address.setTextDirection(View.TEXT_DIRECTION_LTR);
        address.setMaxLines(2);
        address.setEllipsize(TextUtils.TruncateAt.END);
        add(left,address,3);
        flex(row,left);
        add(row,new View(a),dp(9),dp(1),0);
        TextView change=button("Ändern",false,edit);
        change.setMinHeight(dp(48));
        change.setTextSize(15);
        add(row,change,WRAP,WRAP,0);
        return row;
    }

    View failure(String reason,Runnable retry,Runnable edit) {
        LinearLayout body=box(false);
        add(body,logo(),dp(130),dp(130),0);
        add(body,text("Dashboard nicht erreichbar",24,LIGHT,true),13);
        add(body,text(reason,16,MUTED,true),14);
        add(body,button("Erneut versuchen",true,retry),29);
        add(body,button("Adresse ändern",false,edit),12);
        return page(body);
    }

    View menu(String host,Runnable dismiss,Runnable edit,Runnable reload,Runnable quit) {
        FrameLayout shade=new FrameLayout(a);
        shade.setBackgroundColor(0x95100b1b);
        shade.setOnClickListener(v->dismiss.run());
        ScrollView scroll=new ScrollView(a);
        LinearLayout sheet=box(false);
        sheet.setClickable(true);
        sheet.setPadding(dp(23),dp(17),dp(23),dp(9));
        GradientDrawable bg=fill(0xff3d3049,0xff251930,0,0x34ffffff);
        float r=dp(34);
        bg.setCornerRadii(new float[]{r,r,r,r,0,0,0,0});
        sheet.setBackground(bg);
        View handle=new View(a);
        handle.setBackground(fill(0x55dfcce4,0x55dfcce4,4,0));
        add(sheet,handle,dp(45),dp(5),0);
        LinearLayout brand=box(true);
        add(brand,logo(),dp(52),dp(58),0);
        LinearLayout words=box(false);
        pad(words,10,0);
        TextView name=text(a.getString(R.string.app_name),22,LIGHT,false);
        name.setSingleLine();
        name.setAutoSizeTextTypeUniformWithConfiguration(12,22,1,android.util.TypedValue.COMPLEX_UNIT_SP);
        add(words,name,ALL,dp(29),0);
        TextView address=text(host,15,MUTED,false);
        address.setSingleLine();
        address.setEllipsize(TextUtils.TruncateAt.END);
        add(words,address,3);
        flex(brand,words);
        TextView close=button("×",false,dismiss);
        close.setContentDescription("Menü schließen");
        close.setTextSize(23);
        close.setMinHeight(dp(48));
        pad(close,0,0);
        add(brand,close,dp(48),dp(48),0);
        add(sheet,brand,20);
        add(sheet,displayToggle(),14);
        add(sheet,text("Das Display bleibt an, solange das Dashboard sichtbar ist. Das erhöht den Stromverbrauch.",14,MUTED,false),0);
        for(int i=0;i<3;i++) {
            TextView link=button(new String[]{"Adresse ändern","Dashboard neu laden","App schließen"}[i],
                false,new Runnable[]{edit,reload,quit}[i]);
            link.setGravity(Gravity.CENTER_VERTICAL|Gravity.START);
            link.setMinHeight(dp(61));
            link.setCompoundDrawablesRelativeWithIntrinsicBounds(
                new int[]{R.drawable.ic_edit,R.drawable.ic_refresh,R.drawable.ic_power}[i],0,R.drawable.ic_next,0);
            link.setCompoundDrawablePadding(dp(12));
            add(sheet,link,i==0?16:4);
        }
        add(sheet,button("Zum Dashboard   →",true,dismiss),20);
        scroll.addView(sheet,new ScrollView.LayoutParams(ALL,WRAP));
        shade.addView(scroll,new FrameLayout.LayoutParams(ALL,WRAP,Gravity.BOTTOM));
        return shade;
    }
}
