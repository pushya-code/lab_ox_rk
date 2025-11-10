$(document).ready(function(){
    $('#editSampleGroupSaveBtn').hide();
    $('#deleteSampleGroupBtn').on('click', function() {
        MODALUTIL.deleteConfirmModal(deleteSampleGroupCallback);
    });
    $('.recordEditBtn').on('click', function(){
        $(this).hide();
        $('#editSampleGroupSaveBtn').show();
    });
    $('#editSampleGroupSaveBtn').on('click', function(){
        JSUTIL.startSpinner();
        JSUTIL.callAJAXFormPost('editSampleGroupUpdateForm', callbackAfterSampleGroupCreateAndUpdate);
    });
    $('#editShortCodeInput').on('change', function () {
        $('#editShortCodeInputHelp').hide();
        var postUrl = JSUTIL.getUrl('/lb/sampletypes/is_shortcode_unique?shortcode=' + $(this).val());
        JSUTIL.callAJAXGet(postUrl, checkShortCodeCallbackEdit);
    });
    $('#editShortCodeInput').on('keyup', function () {
        $(this).val($(this).val().toUpperCase());
    });
})
function checkShortCodeCallbackEdit(data) {
    if(!data) {
        $('#editShortCodeInputHelp').show();
        $('#editShortCodeInput').val('');
    }
}
function deleteSampleGroupCallback() {
    if(currentSampleGroupId != null && currentSampleGroupId != '') {
        var postUrl = JSUTIL.getUrl('/lb/sampletypes/delete?id=' + currentSampleGroupId);
        JSUTIL.callAJAXGet(postUrl, deleteSampleGroupCompleteCallback);
    }
}
function deleteSampleGroupCompleteCallback() {
    JSUTIL.startSpinner();
    location.reload();
}